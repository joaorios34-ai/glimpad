package com.glimpad.app;

import android.os.Bundle;
import android.view.WindowManager;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Plugins locais registram antes do super.onCreate (documentação do Capacitor).
        registerPlugin(ConexaoSeguraPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        // O painel fica ao lado do monitor: a tela não apaga enquanto o app está aberto.
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }
}
