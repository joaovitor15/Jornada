export function isErroDeRede(erro: unknown): boolean {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return true;
  }

  const mensagem = extrairMensagemErro(erro).toLowerCase();
  return (
    mensagem.includes('failed to fetch') ||
    mensagem.includes('networkerror') ||
    mensagem.includes('network request failed') ||
    mensagem.includes('load failed') ||
    mensagem.includes('fetch') ||
    mensagem.includes('timeout') ||
    mensagem.includes('offline')
  );
}

function extrairMensagemErro(erro: unknown): string {
  if (!erro) {
    return '';
  }
  if (typeof erro === 'string') {
    return erro;
  }
  if (typeof erro === 'object' && 'message' in erro && typeof erro.message === 'string') {
    return erro.message;
  }
  return '';
}

export function traduzirErroAuth(erro: unknown): string {
  if (isErroDeRede(erro)) {
    return 'Sem conexão com a internet. Verifique sua rede e tente novamente.';
  }

  const msg = extrairMensagemErro(erro).toLowerCase();

  if (
    msg.includes('invalid login credentials') ||
    msg.includes('invalid_credentials')
  ) {
    return 'E-mail ou senha incorretos.';
  }

  if (
    msg.includes('user already registered') ||
    msg.includes('already been registered')
  ) {
    return 'Este e-mail já está cadastrado. Tente entrar com sua senha.';
  }

  if (msg.includes('email not confirmed')) {
    return 'Seu e-mail ainda não foi confirmado. Verifique sua caixa de entrada.';
  }

  if (
    msg.includes('password should be at least') ||
    msg.includes('weak_password')
  ) {
    return 'A senha deve ter pelo menos 6 caracteres.';
  }

  if (
    msg.includes('unable to validate email') ||
    msg.includes('invalid format') ||
    msg.includes('email_address_invalid')
  ) {
    return 'Informe um endereço de e-mail válido.';
  }

  if (msg.includes('rate limit') || msg.includes('too many requests')) {
    return 'Muitas tentativas seguidas. Aguarde alguns instantes e tente novamente.';
  }

  if (msg.includes('signup is disabled') || msg.includes('signups not allowed')) {
    return 'O cadastro de novas contas está desativado no momento.';
  }

  return 'Não foi possível concluir a autenticação. Tente novamente.';
}
