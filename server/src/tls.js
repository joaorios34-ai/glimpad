// HTTPS na rede local para o app Android.
// O PC gera o próprio certificado na primeira vez e guarda em server/data/tls (nunca vai para o repositório).
// Não há autoridade certificadora: o app Android confia só neste certificado, pela impressão SHA-256
// que recebe no QR code da página /parear (fixação de certificado).
import path from 'node:path';
import os from 'node:os';
import { X509Certificate, createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import selfsigned from 'selfsigned';
import { pastaRaiz } from './config.js';
import { ipDaRedeLocal } from './endereco.js';

const pasta = path.join(pastaRaiz, 'server', 'data', 'tls');
const arquivoChave = path.join(pasta, 'chave.pem');
const arquivoCert = path.join(pasta, 'certificado.pem');

/** Chave e certificado do PC. Gera na primeira vez (validade de 10 anos; o app confia pela impressão). */
export async function certificadoDoPC() {
  if (existsSync(arquivoChave) && existsSync(arquivoCert)) {
    return { key: readFileSync(arquivoChave, 'utf8'), cert: readFileSync(arquivoCert, 'utf8') };
  }
  const ip = ipDaRedeLocal();
  const nome = os.hostname();
  const fim = new Date();
  fim.setFullYear(fim.getFullYear() + 10);
  const pems = await selfsigned.generate([{ name: 'commonName', value: `Glimpad ${nome}` }], {
    keyType: 'ec',
    curve: 'P-256',
    algorithm: 'sha256',
    notAfterDate: fim,
    extensions: [
      { name: 'basicConstraints', cA: false },
      { name: 'keyUsage', digitalSignature: true },
      { name: 'extKeyUsage', serverAuth: true },
      {
        name: 'subjectAltName',
        altNames: [{ type: 2, value: nome }, { type: 2, value: 'localhost' }, ...(ip ? [{ type: 7, ip }] : [])],
      },
    ],
  });
  mkdirSync(pasta, { recursive: true });
  writeFileSync(arquivoChave, pems.private, { mode: 0o600 });
  writeFileSync(arquivoCert, pems.cert);
  return { key: pems.private, cert: pems.cert };
}

/** Impressão SHA-256 do certificado (DER), em base64url: é o que vai no QR code. */
export function impressaoDoCertificado(certPem) {
  const der = new X509Certificate(certPem).raw;
  return createHash('sha256').update(der).digest('base64url');
}
