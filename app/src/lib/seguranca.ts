// Conexão sem criptografia: modo rede local (http) acessado de outro aparelho.
// No próprio PC (localhost) não conta, porque nada passa pelo Wi-Fi.
export function semCriptografia(): boolean {
  return location.protocol === 'http:' && !['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
}
