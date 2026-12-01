package com.glimpad.app;

import android.os.Build;
import android.util.Base64;

import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import java.io.IOException;
import java.security.MessageDigest;
import java.security.cert.CertificateException;
import java.security.cert.X509Certificate;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

import javax.net.ssl.SSLContext;
import javax.net.ssl.TrustManager;
import javax.net.ssl.X509TrustManager;

import okhttp3.Call;
import okhttp3.Callback;
import okhttp3.MediaType;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.RequestBody;
import okhttp3.Response;
import okhttp3.WebSocket;
import okhttp3.WebSocketListener;

/**
 * Conexão com o PC feita em código nativo, sempre criptografada.
 *
 * - Sem "impressao": HTTPS comum (Tailscale), com a validação normal do Android.
 * - Com "impressao": HTTPS da rede local com o certificado próprio do PC. Só é aceito o certificado
 *   cuja impressão SHA-256 (base64url) é a que veio no QR code da página Parear celular.
 *   Como o certificado é conferido byte a byte, o nome do host não precisa bater.
 *
 * Sem endereço http: o Android já bloqueia tráfego sem criptografia por padrão neste app.
 *
 * A partir do Android 17, o acesso à rede local precisa da permissão ACCESS_LOCAL_NETWORK
 * (grupo "Dispositivos por perto"); sem ela, a conexão com o PC só esgota o tempo.
 */
@CapacitorPlugin(
    name = "ConexaoSegura",
    permissions = { @Permission(alias = ConexaoSeguraPlugin.REDE_LOCAL, strings = { "android.permission.ACCESS_LOCAL_NETWORK" }) }
)
public class ConexaoSeguraPlugin extends Plugin {

    static final String REDE_LOCAL = "redeLocal";
    private static final MediaType JSON = MediaType.get("application/json; charset=utf-8");
    private volatile WebSocket socket;
    // Cada conexão nova (ou fechada pelo app) troca a geração: eventos de sockets antigos são ignorados.
    private final AtomicInteger geracao = new AtomicInteger();
    private boolean jaPediuRedeLocal = false;

    /**
     * Na rede local (com impressão) e no Android 17+, pede a permissão antes de conectar. Devolve true se tratou
     * a chamada: pediu a permissão (só uma vez por abertura do app, para não insistir a cada reconexão) ou recusou.
     */
    private boolean pediuRedeLocal(PluginCall call, String depois) {
        String impressao = call.getString("impressao");
        if (impressao == null || impressao.isEmpty() || Build.VERSION.SDK_INT < 37) return false;
        if (getPermissionState(REDE_LOCAL) == PermissionState.GRANTED) return false;
        if (jaPediuRedeLocal) return semRedeLocal(call);
        jaPediuRedeLocal = true;
        requestPermissionForAlias(REDE_LOCAL, call, depois);
        return true;
    }

    private boolean semRedeLocal(PluginCall call) {
        if (getPermissionState(REDE_LOCAL) == PermissionState.GRANTED) return false;
        call.reject("Sem permissão para a rede local. Em Configurações > Apps > Glimpad > Permissões, permita Dispositivos por perto.");
        return true;
    }

    @PermissionCallback
    private void postDepoisDaPermissao(PluginCall call) {
        if (!semRedeLocal(call)) post(call);
    }

    @PermissionCallback
    private void conectarDepoisDaPermissao(PluginCall call) {
        if (!semRedeLocal(call)) conectar(call);
    }

    /** Cliente HTTP: o padrão, ou um que só confia no certificado com a impressão dada. */
    private OkHttpClient cliente(String impressao) throws Exception {
        OkHttpClient.Builder b = new OkHttpClient.Builder()
            .connectTimeout(8, TimeUnit.SECONDS)
            .readTimeout(0, TimeUnit.SECONDS)
            .pingInterval(20, TimeUnit.SECONDS);
        if (impressao == null || impressao.isEmpty()) return b.build();

        final String esperada = impressao;
        X509TrustManager fixado = new X509TrustManager() {
            @Override
            public void checkClientTrusted(X509Certificate[] chain, String authType) throws CertificateException {
                throw new CertificateException("Não usado.");
            }

            @Override
            public void checkServerTrusted(X509Certificate[] chain, String authType) throws CertificateException {
                if (chain == null || chain.length == 0) throw new CertificateException("Sem certificado.");
                try {
                    byte[] hash = MessageDigest.getInstance("SHA-256").digest(chain[0].getEncoded());
                    String real = Base64.encodeToString(hash, Base64.URL_SAFE | Base64.NO_PADDING | Base64.NO_WRAP);
                    if (!MessageDigest.isEqual(real.getBytes(), esperada.getBytes())) {
                        throw new CertificateException("Certificado diferente do pareado.");
                    }
                } catch (CertificateException e) {
                    throw e;
                } catch (Exception e) {
                    throw new CertificateException(e);
                }
            }

            @Override
            public X509Certificate[] getAcceptedIssuers() {
                return new X509Certificate[0];
            }
        };
        SSLContext ssl = SSLContext.getInstance("TLS");
        ssl.init(null, new TrustManager[] { fixado }, null);
        return b.sslSocketFactory(ssl.getSocketFactory(), fixado)
            // O certificado já foi conferido pela impressão: o nome do host (um IP da rede local) pode mudar.
            .hostnameVerifier((host, sessao) -> true)
            .build();
    }

    private static boolean ehHttps(String url) {
        return url != null && (url.startsWith("https://") || url.startsWith("wss://"));
    }

    /** POST com JSON (pareamento e verificação do token). Devolve { status, corpo }. */
    @PluginMethod
    public void post(PluginCall call) {
        String url = call.getString("url");
        String corpo = call.getString("corpo", "{}");
        if (!ehHttps(url)) {
            call.reject("Endereço sem criptografia não é aceito.");
            return;
        }
        if (pediuRedeLocal(call, "postDepoisDaPermissao")) return;
        try {
            Request pedido = new Request.Builder().url(url).post(RequestBody.create(corpo, JSON)).build();
            // O cliente do WebSocket não tem limite de leitura; o POST precisa de um prazo para não ficar pendurado.
            OkHttpClient c = cliente(call.getString("impressao")).newBuilder().callTimeout(15, TimeUnit.SECONDS).build();
            c.newCall(pedido).enqueue(new Callback() {
                @Override
                public void onFailure(Call chamada, IOException e) {
                    call.reject("Não achei o PC: " + e.getMessage());
                }

                @Override
                public void onResponse(Call chamada, Response r) {
                    try (Response resposta = r) {
                        JSObject ret = new JSObject();
                        ret.put("status", resposta.code());
                        ret.put("corpo", resposta.body() != null ? resposta.body().string() : "");
                        call.resolve(ret);
                    } catch (Exception e) {
                        call.reject("Não achei o PC: " + e.getMessage());
                    }
                }
            });
        } catch (Exception e) {
            call.reject(e.getMessage());
        }
    }

    /** Abre o WebSocket. Eventos: "aberta", "mensagem" { texto }, "fechada" { codigo, motivo }. */
    @PluginMethod
    public void conectar(PluginCall call) {
        String url = call.getString("url");
        if (!ehHttps(url)) {
            call.reject("Endereço sem criptografia não é aceito.");
            return;
        }
        if (pediuRedeLocal(call, "conectarDepoisDaPermissao")) return;
        fecharAtual(1000, "nova conexão");
        final int minha = geracao.get();
        try {
            Request pedido = new Request.Builder().url(url).build();
            socket = cliente(call.getString("impressao")).newWebSocket(pedido, new WebSocketListener() {
                @Override
                public void onOpen(WebSocket ws, Response r) {
                    if (minha == geracao.get()) notifyListeners("aberta", new JSObject());
                }

                @Override
                public void onMessage(WebSocket ws, String texto) {
                    if (minha != geracao.get()) return;
                    JSObject m = new JSObject();
                    m.put("texto", texto);
                    notifyListeners("mensagem", m);
                }

                @Override
                public void onClosing(WebSocket ws, int codigo, String motivo) {
                    ws.close(codigo, null);
                }

                @Override
                public void onClosed(WebSocket ws, int codigo, String motivo) {
                    avisarFechada(minha, codigo, motivo);
                }

                @Override
                public void onFailure(WebSocket ws, Throwable t, Response r) {
                    avisarFechada(minha, 1006, t.getMessage());
                }
            });
            call.resolve();
        } catch (Exception e) {
            call.reject(e.getMessage());
        }
    }

    private void avisarFechada(int minha, int codigo, String motivo) {
        // Só a conexão atual avisa; troca a geração para avisar uma vez só.
        if (!geracao.compareAndSet(minha, minha + 1)) return;
        socket = null;
        JSObject m = new JSObject();
        m.put("codigo", codigo);
        m.put("motivo", motivo == null ? "" : motivo);
        notifyListeners("fechada", m);
    }

    @PluginMethod
    public void enviar(PluginCall call) {
        if (socket == null || !socket.send(call.getString("texto", ""))) {
            call.reject("Sem conexão.");
            return;
        }
        call.resolve();
    }

    @PluginMethod
    public void fechar(PluginCall call) {
        fecharAtual(1000, "fechado pelo app");
        call.resolve();
    }

    private void fecharAtual(int codigo, String motivo) {
        geracao.incrementAndGet(); // os eventos da conexão fechada pelo app não chegam mais ao JS
        WebSocket s = socket;
        socket = null;
        if (s != null) s.close(codigo, motivo);
    }

    @Override
    protected void handleOnDestroy() {
        fecharAtual(1001, "app fechado");
    }
}
