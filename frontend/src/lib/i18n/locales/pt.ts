import type { Dictionary } from "../index"

/** Português (BR). Типизирован по русскому словарю — пропущенный ключ ломает сборку. */
const pt: Dictionary = {
  // ─── Metadados da página ────────────────────────────────────────────────
  "meta.title": "Humanizar texto IA online — reescrever texto de IA como humano | HomoText",
  "meta.description":
    "Humanize texto do ChatGPT e tire o rastro de IA em um clique — o resultado soa humano.",
  "meta.privacy.title": "Política de Privacidade — HomoText",
  "meta.privacy.description":
    "Política de privacidade do serviço HomoText e de sua extensão para o Chrome",
  "meta.oferta.title": "Termos de Serviço — HomoText",
  "meta.oferta.description": "Termos de serviço do HomoText",
  "meta.requisites.title": "Dados da Empresa — HomoText",
  "meta.requisites.description": "Dados do prestador HomoText — AI Text Humanizer",
  "meta.partner.title": "Programa de Afiliados — HomoText",
  "meta.partner.description":
    "Indique amigos e ganhe com o programa de afiliados do HomoText: 20% das compras dos indicados e 10% do segundo nível.",

  // ─── Comum / cabeçalho ──────────────────────────────────────────────────
  "header.partners": "Parceiros",
  "header.blog": "Blog",
  "header.admin": "Admin",
  "header.themeToggle": "Alternar tema",
  "header.avatarAlt": "Avatar",
  "header.login": "Entrar",
  "header.account": "Conta",
  "header.close": "Fechar",
  "header.language": "Idioma da interface",

  // ─── Página inicial ─────────────────────────────────────────────────────
  "landing.badge": "Humanizador de texto IA",
  "landing.h1": "Faça o texto de IA parecer humano",
  "landing.title1": "O ChatGPT escreveu.",
  "landing.title2": "Você corrigiu.",
  "landing.title3": "O {brand} faz isso por você.",
  "landing.subtitle":
    "Humanize texto IA online: chega de “no cenário atual de rápidas mudanças” e “libere todo o seu potencial” — escrita natural, sem clichês nem construções repetitivas, que preserva o seu sentido.",
  "landing.pricingLine1": "Humanize texto IA — seus primeiros 5 usos grátis.",
  "landing.pricingPrice": "{price}/mês",
  "landing.pricingTail": " — 100.000 tokens, e os não usados se acumulam.",
  "landing.tokenNote":
    "A cobrança é por volume de texto: cerca de 1 token por caractere. 100.000 tokens equivalem a umas 30 execuções num texto de 3.000 caracteres. Reescreva texto de IA como humano grátis: até 1.500 caracteres por execução, após entrar com Telegram ou Google.",

  // ─── FAQ (bloco visível e marcação FAQPage) ─────────────────────────────
  "faq.title": "Perguntas frequentes",
  "faq.1.q": "Como funciona o humanizador de texto IA?",
  "faq.1.a":
    "O serviço envia seu texto ao modelo DeepSeek V4 Pro e o reescreve para que os padrões típicos de IA desapareçam: clichês como “in today's landscape”, conectivos repetitivos e ritmo uniforme demais. O sentido e os fatos permanecem — muda apenas a forma.",
  "faq.2.q": "O HomoText contorna detectores de IA e plágio?",
  "faq.2.a":
    "Sim. Removemos exatamente os sinais que os detectores (GPTZero, Originality.ai, Turnitin, Copyleaks) e o sistema de conteúdo útil do Google usam para distinguir texto automático de humano: construções-modelo, vocabulário previsível e transições suaves demais. Após a reescrita, o texto passa por uma checagem de naturalidade.",
  "faq.3.q": "Quanto custa e há testes grátis?",
  "faq.3.a":
    "As primeiras 5 execuções são grátis após o cadastro — até 1.500 caracteres cada. Depois, o plano Pro oferece 100.000 tokens por mês: os não usados se acumulam, e você pode comprar pacotes extras.",
  "faq.4.q": "O que são tokens e quanto um texto consome?",
  "faq.4.a":
    "Um token é a unidade de volume usada na cobrança. Em média, cerca de 1 token por caractere: um texto de 3.000 caracteres custa cerca de 3.000 tokens. Ou seja, 100.000 tokens dão aproximadamente 30 execuções.",
  "faq.5.q": "Em quais idiomas o HomoText funciona?",
  "faq.5.a":
    "A interface e o processamento estão disponíveis em russo, inglês, espanhol e português. Dá para usar no navegador (Chrome, Edge, Brave) e no bot do Telegram @homotext_ai_bot — com o mesmo saldo de tokens.",

  // ─── Rodapé ─────────────────────────────────────────────────────────────
  "footer.partners": "Parceiros",
  "footer.requisites": "Dados legais",
  "footer.oferta": "Termos",
  "footer.privacy": "Privacidade",

  // ─── Cookies ────────────────────────────────────────────────────────────
  "cookie.aria": "Consentimento de cookies",
  "cookie.text":
    "Usamos cookies para o site funcionar e estatísticas anônimas do Google Analytics para saber o que melhorar. Sem consentimento, a análise funciona sem cookies — nenhuma função do site fica bloqueada.",
  "cookie.accept": "Aceitar",
  "cookie.decline": "Recusar",
  "cookie.more": "Saiba mais",

  // ─── Exemplos antes / depois ────────────────────────────────────────────
  "examples.title": "Antes e depois",
  "examples.subtitle": "À esquerda, o que o modelo escreve. À direita, como uma pessoa lê.",
  "examples.aiLabel": "Texto de IA",
  "examples.humanLabel": "Texto humano",
  "examples.note":
    "O primeiro exemplo vem da documentação do produto; os outros são reescritas típicas. Você pode testar o seu próprio texto na demonstração abaixo.",
  "examples.1.label": "E-mail profissional",
  "examples.1.before":
    "In today's fast-paced business landscape, leveraging innovative AI solutions is a game-changer for organizations seeking to unlock their full potential.",
  "examples.1.after":
    "AI moves fast. Most people can't keep up. Here's what actually works... been there, done that.",
  "examples.2.label": "E-mail para cliente",
  "examples.2.before":
    "Prezado cliente, no atual cenário empresarial de rápidas mudanças é essencial adotar soluções inovadoras para otimizar seus processos e alcançar a máxima eficiência.",
  "examples.2.after":
    "Olá! Seus processos podem andar mais rápido — mas não com qualquer ferramenta. Eu olhei como o seu funil está montado. Tem dois pontos onde você perde tempo todos os dias.",
  "examples.3.label": "Texto acadêmico",
  "examples.3.before":
    "No âmbito do presente trabalho, é necessário observar que a transformação digital constitui um fator-chave que exerce influência substancial sobre o desenvolvimento das organizações modernas.",
  "examples.3.after":
    "A transformação digital muda as empresas, sim. Mas só rende onde os processos já estão organizados — caso contrário, vira automação caríssima do caos. Explico o porquê abaixo.",

  // ─── Demo ───────────────────────────────────────────────────────────────
  "demo.aiLabel": "Texto de IA",
  "demo.placeholder": "In today's fast-paced business landscape, leveraging AI...",
  "demo.styleLabel": "Estilo",
  "demo.style.infostyle": "Infoestilo (rigoroso)",
  "demo.style.commercial": "Comercial / Vendas",
  "demo.style.business": "E-mail corporativo",
  "demo.style.seo": "Artigo SEO",
  "demo.style.youth": "Juvenil",
  "demo.style.school": "Escolar",
  "demo.style.student": "Universitário",
  "demo.style.academic": "Acadêmico",
  "demo.style.comments": "Comentários",
  "demo.disciplineLabel": "Disciplina",
  "demo.disciplineAuto": "Auto (detectar)",
  "discipline.law": "Direito",
  "discipline.economics": "Economia",
  "discipline.tech_it": "TI / engenharia",
  "discipline.medicine": "Medicina",
  "discipline.humanities": "Humanidades",
  "discipline.natural_sciences": "Ciências naturais",
  "demo.instructionLabel": "Instrução própria",
  "demo.instructionPlaceholder":
    "Ex.: deixe mais seco, sem jargão burocrático, mantenha meu tom…",
  "demo.submit": "Humanizar",
  "demo.submitting": "Humanizando…",
  "demo.stage1": "Analisando o texto…",
  "demo.stage2": "Reescrevendo…",
  "demo.stage3": "Verificando se soa natural…",
  "demo.elapsed": "{n}s decorridos",
  "demo.error": "Não foi possível processar o texto",
  "demo.tokensUsed": "{n} tokens usados",
  "demo.balance": "saldo {n}",
  "demo.freeLeft": "usos grátis restantes: {n}",
  "demo.humanLabel": "Texto humano",
  "demo.preview": "Formatado",
  "demo.raw": "Markdown",
  "demo.hintPreview": "copia com a formatação",
  "demo.hintRaw": "editável",
  "demo.copy": "Copiar o resultado",
  "demo.copied": "Copiado",
  "demo.teaserTitle": "Seu texto está pronto!",
  "demo.teaserHint":
    "Cadastre-se para ver o texto completo. Após entrar com Telegram ou Google, você ganha 5 execuções grátis.",
  "demo.teaserButton": "Cadastrar-se",
  "demo.limitHint": "Até {n} caracteres por execução.",
  "demo.freeLimitHint": "Execuções grátis restantes: {left}. Até {n} caracteres por execução.",
  "demo.freeRequiresLogin": "As execuções grátis liberam após vincular Telegram ou Google na sua conta.",

  // ─── Preços ─────────────────────────────────────────────────────────────
  // ─── Programa de parceiros (página) ─────────────────────────────────────
  "partner.title": "Programa de parceiros",
  "partner.soon": "Em breve",
  "partner.soonText":
    "O programa abrirá para usuários internacionais em breve — estamos configurando os pagamentos de recompensas.",
  "partner.backHome": "Voltar ao início",

  "pricing.badge": "Assinatura",
  "pricing.period": "mês",
  "pricing.timeSaved": "🔥 Economiza mais de 15 horas de edição manual por mês",
  "pricing.teamButton": "Para equipes e agências",
  "pricing.teamTitle": "Plano de equipe (Acesso antecipado)",
  "pricing.teamText": "Um espaço de trabalho compartilhado para editores e redatores. Deixe sua solicitação para obter condições especiais para sua agência.",
  "pricing.teamCta": "Solicitar pelo Telegram",
  "alternatives.compareTitle": "Comparação: HomoText vs {name}",
  "alternatives.colFeature": "Parâmetro",
  "alternatives.more": "Outras comparações",
  "paywall.title": "Acabaram as tentativas grátis",
  "paywall.stop": "Seu texto continua sintético. Você não pode enviá-lo assim a um cliente: as marcas de IA aparecem no primeiro parágrafo.",
  "paywall.value1": "Quebrar o ritmo mecânico das frases",
  "paywall.value2": "Remover clichês («no mundo atual», «vale destacar»)",
  "paywall.value3": "Devolver uma voz humana natural ao texto",
  "paywall.once": "Pagamento único, sem renovação",
  "paywall.best": "Mais vantajoso",
  "paywall.tokens": "tokens",
  "paywall.note": "Pague com cartão",
  "paywall.allTools": "As 7 ferramentas do estúdio",
  "paywall.timeSaved": "Economiza mais de 15 horas de edição manual por mês",
  "footer.engine": "Motor de sintaxe anti-padrões",
  "footer.alternatives": "Alternativas",
  "alternatives.title": "HomoText vs concorrentes",
  "alternatives.subtitle": "Comparações honestas de ferramentas de humanização de IA: escolha a que se encaixa no seu fluxo de trabalho.",
  "seo.operatingSystem": "Web, Chrome, Edge, Brave",
  "pricing.pack.pro": "Assinatura Pro",
  "pricing.pack.month": "Acesso mensal",
  "pricing.pack.s": "Pacote S",
  "pricing.pack.m": "Pacote M",
  "pricing.pack.l": "Pacote L",
  "pricing.tokensPerMonth": "{n} tokens por mês",
  "pricing.whatIsToken": "O que é um token?",
  "pricing.tokenExplainer":
    "Um token é a unidade de volume pela qual cobramos. Cobramos tanto o texto original quanto o resultado: 3.000 caracteres ≈ 3.000 tokens. Então {n} tokens são umas 30 execuções num texto de 3.000 caracteres.",
  "pricing.feature1": "{n} tokens/mês — os não usados se acumulam",
  "pricing.feature2": "Motor de sintaxe anti-padrões (remove clichês de IA e o ritmo robótico)",
  "pricing.feature3":
    "Extensão para Chrome (funciona no Chrome, Edge, Brave) — conta compartilhada com o site",
  "pricing.feature4": "Bot do Telegram @homotext_ai_bot — o mesmo saldo de tokens",
  "pricing.feature5": "Cancele quando quiser",
  "pricing.subscribe": "Assinar — {price}/{period}",
  "pricing.more": "Precisa de mais tokens? Adicione um pacote:",
  "pricing.refDiscount": "−20% em pacotes com o seu link de indicação",
  "pricing.tokens": "{n} tokens",
  "pricing.loginToPay": "Entre na sua conta para pagar",
  "pricing.paymentNote":
    "Pagamento via Robokassa. Aceitamos Visa e Mastercard. Pagamento único por 30 dias de acesso, sem renovação automática.",

  // ─── Gestão da assinatura ───────────────────────────────────────────────
  "sub.title": "Assinatura",
  "sub.status": "Status",
  "sub.active": "Ativa",
  "sub.activeUntil": "Ativa até {date}",
  "sub.expired": "Expirada",
  "sub.none": "Sem assinatura",
  "sub.expires": "Válida até",
  "sub.limit": "Limite do plano",
  "sub.limitValue": "{n} tokens por mês",
  "sub.spent": "Usado",
  "sub.remaining": "Restante",
  "sub.renew": "Renovação automática",
  "sub.renewOn": "ativada",
  "sub.renewOff":
    "A renovação automática está desativada — o acesso e os tokens permanecem até o fim do período pago.",
  "sub.unsubscribe": "Cancelar a assinatura",
  "sub.unsubscribing": "Cancelando…",
  "sub.confirm":
    "Cancelar a assinatura? Ela não será renovada, mas o acesso e os tokens permanecem até o fim do período pago.",
  "sub.cancelled":
    "Assinatura cancelada. O acesso permanece até o fim do período pago.",
  "sub.cancelFailed": "Não foi possível cancelar a assinatura",

  // ─── Modal de pagamento ─────────────────────────────────────────────────
  "pay.title": "Confirmar pagamento",
  "pay.subtitle": "O pagamento abrirá na página segura do provedor.",
  "pay.tokens": "Tokens",
  "pay.method": "Forma de pagamento",
  "pay.methodValue": "Cartão",
  "pay.recurringNote":
    "A assinatura é renovada mensalmente e você pode cancelar quando quiser. Os tokens não usados se acumulam.",
  "pay.onceNote":
    "Pagamento único. Os tokens são creditados logo após o pagamento e não expiram.",
  "pay.tokenRate": "3.000 caracteres ≈ 3.000 tokens.",
  "pay.cancel": "Cancelar",
  "pay.creating": "Criando o pagamento…",
  "pay.goToPay": "Ir para o pagamento · {price}",
  "pay.createFailed": "Não foi possível criar o pagamento",
  "pay.processing": "Processando o pagamento",
  "pay.processingHint":
    "Normalmente leva alguns segundos. Não feche a página — os tokens serão creditados automaticamente.",
  "pay.done": "Pagamento concluído, tokens creditados",
  "pay.credited": "+{n} tokens",
  "pay.currentBalance": "Saldo atual: {n}",
  "pay.pending": "O pagamento ainda está sendo processado",
  "pay.pendingHint":
    "Se foi cobrado, os tokens chegarão em alguns minutos. Você pode atualizar o status ou voltar depois — o saldo fica na sua conta.",
  "pay.refresh": "Atualizar status",
  "pay.guest": "Entre para ver seu saldo",
  "pay.guestHint":
    "Se você já pagou, entre do mesmo jeito de antes — seus tokens estarão lá.",
  "pay.backHome": "← Voltar ao início",
  "pay.failed": "Pagamento não concluído",
  "pay.failedHint":
    "O pagamento falhou ou foi cancelado. Você não foi cobrado — pode tentar novamente.",

  // ─── Conta e login ──────────────────────────────────────────────────────
  "account.tab.login": "Entrar",
  "account.tab.register": "Cadastro",
  "account.tab.profile": "Perfil",
  "account.emailPlaceholder": "E-mail",
  "account.passwordPlaceholder": "Senha (mín. 6 caracteres)",
  "account.signIn": "Entrar",
  "account.signUp": "Criar conta",
  "account.or": "ou",
  "account.confirm": "Confirmar",
  "account.resend": "Enviar o código novamente",
  "account.codePrompt": "Digite o código de 6 dígitos que enviamos para {email}",
  "account.codeSent": "Enviamos um código de confirmação por e-mail",
  "account.codeResent": "O código foi enviado novamente",
  "account.enterCode": "Digite o código do e-mail ou peça um novo",
  "account.notFound": "Não encontramos sua conta — faça o cadastro",
  "account.popupBlocked":
    "O navegador bloqueou a janela de login. Permita pop-ups para este site.",
  "account.error": "Ocorreu um erro",
  "account.defaultName": "Usuário",
  "account.uploading": "Enviando…",
  "account.uploadAvatar": "Enviar avatar",
  "account.avatarFailed": "Não foi possível enviar o avatar",
  "account.tgLinked": "✓ Telegram vinculado — saldo compartilhado com o bot",
  "account.tgPrompt": "Vincule o Telegram para compartilhar seu saldo com @{bot}:",
  "account.tgLink": "Vincular Telegram",
  "account.yandex": "Yandex",
  "account.yandexLinked": "✓ Yandex vinculado",
  "account.yandexPrompt": "Vincule o Yandex para entrar com um clique:",
  "account.yandexLink": "Vincular Yandex",
  "account.google": "Google",
  "account.googleLinked": "✓ Google vinculado",
  "account.googlePrompt": "Vincule o Google para entrar com um clique:",
  "account.googleLink": "Vincular Google",
  "account.apiKey.title": "Chave de API (MCP)",
  "account.apiKey.hint":
    "Para ferramentas externas e MCP: cole a chave na configuração do Claude, Cursor ou MiMoCode.",
  "account.apiKey.none": "Nenhuma chave criada.",
  "account.apiKey.shownOnce":
    "Exibida uma vez: copie agora. Depois você verá apenas um prefixo mascarado.",
  "account.apiKey.create": "Criar chave",
  "account.apiKey.rotate": "Regenerar chave",
  "account.apiKey.delete": "Excluir",
  "account.affiliate": "Programa de parceiros",
  "account.copy": "Copiar",
  "account.referrals": "Indicações: {l1} (+ {l2} de nível 2)",
  "account.earned": "Ganho: {earned}₽ · a receber: {unpaid}₽",
  "account.affiliateNote":
    "Compartilhe seu link — ganhe 20% das compras de uma indicação e 10% das compras das indicações dela.",
  "account.openPartner": "Abrir o painel de parceiros →",
  "account.topUp": "Comprar tokens",
  "account.topUpTitle": "Pacotes de tokens",
  "account.logout": "Sair",

  // ─── Login com Yandex (janela pop-up) ───────────────────────────────────
  "auth.preparing": "Preparando…",
  "auth.statusLogin": "Entrando…",
  "auth.statusRegister": "Criando sua conta…",
  "auth.statusLink": "Vinculando o Yandex…",
  "auth.title": "Login com Yandex — confirme na janela que acabou de abrir",
  "auth.stateFailed": "A verificação de estado falhou. Tente entrar novamente.",
  "auth.loginFirst": "Entre na sua conta primeiro",
  "auth.yandexFailed": "Não foi possível entrar com o Yandex",
  "auth.googleTitle": "Entrar com o Google — confirme na janela aberta",
  "auth.googleFailed": "Não foi possível entrar com o Google",
  "auth.statusLinkGoogle": "Vinculando o Google…",
  "auth.done": "Pronto! Voltando…",
  "auth.extDone": "Pronto! Volte para a extensão — a sessão já está iniciada.",
  "auth.error": "Erro de login",
  "auth.backHome": "← Voltar ao início",

  // ─── Telegram: login e vinculação ───────────────────────────────────────
  "tg.badData": "Dados de autorização inválidos",
  "tg.signingIn": "Entrando…",
  "tg.error": "Erro de login",
  "tg.doneClose": "Pronto! Você pode fechar esta janela.",
  "tg.done": "Pronto! Voltando…",
  "tg.title": "Login com Telegram — confirme na janela que acabou de abrir",
  "tg.button": "Entrar com Telegram",
  "tg.linkTitle": "Vincule o Telegram para compartilhar seu saldo com o bot",
  "tg.linking": "Vinculando…",
  "tg.linkFailed": "Falha ao vincular",
  "tg.linked": "Telegram vinculado! Voltando…",

  // ─── Cluster «Estudantes» (/students) ───────────────────────────────────
  "meta.students.title":
    "Burlar a detecção de IA do Turnitin e GPTZero — aumente a originalidade do seu TCC | HomoText",
  "meta.students.description":
    "Como passar pela detecção de IA do Turnitin e GPTZero no seu TCC ou trabalho? O HomoText remove as marcas de IA e eleva a originalidade acima de 90% em um clique.",

  "students.h1": "Como burlar a detecção de IA em 2026 com humanização neural de texto",
  "students.subtitle":
    "Elevamos a originalidade de trabalhos, TCC e monografias acima de 90% em um clique. Removemos as “marcas d'água” do ChatGPT. Sem caracteres ocultos nem troca de letras — apenas reescrita semântica profunda.",
  "students.demoPlaceholder":
    "Cole a introdução do seu TCC ou trabalho (até 1000 caracteres)...",

  "students.pain.title": "Por que trocar sinônimos e ocultar texto não funcionam mais",
  "students.pain.text":
    "Os sistemas acadêmicos modernos usam detecção de paráfrase e bases de dados entre instituições (Turnitin, SafeAssign, Copyleaks, GPTZero). Os algoritmos reconhecem o estilo padronizado do ChatGPT e a sinonimização barata. Se você apenas trocar palavras ou colar caracteres invisíveis, o documento é marcado como “suspeito” e o professor rejeita o trabalho.",
  "students.pain.conclusion":
    "O único caminho é mudar a estrutura das frases, o ritmo e o estilo como um estudante de verdade escreveria.",

  "students.solution.title": "O matador de detectores de IA: como elevamos a originalidade da sua monografia",
  "students.solution.1.title": "Algoritmo Humanize AI",
  "students.solution.1.text":
    "Não apenas trocamos palavras: reconstruímos a lógica dos parágrafos. O sistema passa pelos detectores do Turnitin e do GPTZero e pelo módulo de paráfrase com IA.",
  "students.solution.2.title": "Estilo de estudante",
  "students.solution.2.text":
    "O texto continua acadêmico, mas perde o ar “robótico” — enchimento, burocracia e repetições típicas dos modelos de linguagem.",
  "students.solution.3.title": "Privacidade",
  "students.solution.3.text":
    "Não publicamos seus trabalhos. Seu texto nunca vai para a base de dados de outra faculdade.",
  "students.solution.4.title": "Resultado instantâneo",
  "students.solution.4.text":
    "Humanizar um texto de IA leva cerca de 15 segundos. Esqueça as noites em claro reescrevendo à mão.",

  "students.reviews.title": "Eles já passaram nos exames com o HomoText",
  "students.review1.text":
    "«Gerei a monografia no Claude, o professor conferiu: 32% de originalidade. Passei neste humanizador e subiu para 88%. Passei na banca, obrigado!»",
  "students.review1.author": "Alex, 4.º ano",
  "students.review2.text":
    "«Eu tentava esconder que o texto tinha sido escrito por IA. Os sinonimizadores comuns faziam bobagem. O HomoText realmente reescreveu como uma pessoa — tirei nota máxima no trabalho.»",
  "students.review2.author": "Maria, universidade",

  "students.faq.title": "Perguntas frequentes sobre passar nas verificações de IA",
  "students.faq.1.q": "O detector oficial vai aceitar meu texto?",
  "students.faq.1.a":
    "Sim. Nosso algoritmo é ajustado justamente para passar pela detecção de paráfrase com IA. O texto é reconhecido como escrito por uma pessoa e o documento mantém o status “limpo”.",
  "students.faq.2.q": "O sentido do meu trabalho ou monografia vai mudar?",
  "students.faq.2.a":
    "Não. O HomoText preserva os fatos, a terminologia e a ideia central. Mudam apenas o ritmo e a estrutura sintática das frases, para elevar a originalidade.",
  "students.faq.3.q": "A formatação será preservada?",
  "students.faq.3.a":
    "Você cola texto simples, sem formatação. Depois de humanizar, cole de volta no documento do Word para manter os estilos e as fontes originais.",

  "students.cta.title": "Pronto para aumentar seu percentual de originalidade?",
  "students.cta.text":
    "Cadastre-se agora e receba limites gratuitos para testar o antidetector de ChatGPT no seu próprio trabalho.",
  "students.cta.button": "Começar grátis",
  "students.backHome": "← Voltar ao início",
  "footer.students": "Para estudantes",

  // ─── Cluster «SEO e copywriters» (/seo-copywriting) ─────────────────────
  "meta.seo.title": "Humanizar conteúdo de IA para SEO — tirar rastros de IA do texto | HomoText",
  "meta.seo.description":
    "Humanizador de textos de IA para especialistas em SEO e copywriters. Torne seu conteúdo de IA indetectável, reduza a densidade de palavras-chave e proteja seu site do Google Helpful Content.",

  "seo.h1": "Como tirar rastros de IA do texto e proteger seu site dos filtros",
  "seo.subtitle":
    "Tire os rastros de IA do texto online: removemos as «marcas d'água» do ChatGPT e do Claude e deixamos o texto natural, sem enchimento nem spam de palavras-chave — conteúdo que os algoritmos premiam.",
  "seo.demoPlaceholder":
    "Cole seu artigo de SEO ou post gerado (até 1000 caracteres)...",

  "seo.pain.title": "Por que o Google e os clientes rejeitam o ChatGPT cru",
  "seo.pain.text":
    "Os modelos de linguagem escrevem com alta previsibilidade (perplexity baixa) e ritmo uniforme (burstiness baixa). Os sistemas de conteúdo útil do Google e os classificadores de spam detectam esses padrões e rebaixam a página. No mercado freelance os clientes usam detectores (Originality.ai, Copyleaks, GPTZero, Turnitin) e se recusam a pagar por texto robótico com enchimento e repetição de palavras-chave.",

  "seo.table.title": "A diferença que os algoritmos veem",
  "seo.table.col1": "Parâmetro",
  "seo.table.col2": "ChatGPT cru",
  "seo.table.col3": "HomoText",
  "seo.table.r1.name": "Estilo e ritmo",
  "seo.table.r1.bad": "Frases padronizadas, orações do mesmo tamanho",
  "seo.table.r1.good": "Ritmo variado, expressões naturais, cadência humana",
  "seo.table.r2.name": "Detectores de IA",
  "seo.table.r2.bad": "90–100% de probabilidade de IA",
  "seo.table.r2.good": "0–10% — lido como humano",
  "seo.table.r3.name": "Enchimento e densidade",
  "seo.table.r3.bad": "Excesso de fórmulas (“Vale destacar…”, “Em conclusão…”)",
  "seo.table.r3.good": "Texto enxuto, léxico LSI, foco na intenção",
  "seo.table.r4.name": "Risco de filtros de SEO",
  "seo.table.r4.bad": "Crítico",
  "seo.table.r4.good": "Nenhum",

  "seo.cards.title": "Um humanizador feito para profissionais",
  "seo.cards.1.title": "Oculte a IA no seu texto e preserve as palavras-chave",
  "seo.cards.1.text":
    "Não destruímos sua semântica. O algoritmo trata com cuidado as palavras-chave comerciais e informativas e reescreve apenas o que está ao redor delas.",
  "seo.cards.2.title": "Escala com você",
  "seo.cards.2.text":
    "Feito para redes de sites e produção massiva de artigos, onde prazos e volume importam.",
  "seo.cards.3.title": "Passa no Copyleaks e no Originality.ai",
  "seo.cards.3.text":
    "Baixamos a densidade de palavras-chave e removemos os clichês de estilo.",

  "seo.reviews.title": "Casos de webmasters",
  "seo.review1.text":
    "«Montei uma rede de 10 sites com conteúdo do GPT-4. Um mês depois 7 caíram no filtro de páginas de baixo valor do Yandex. Passei os 3 restantes pelo HomoText: o tráfego subiu e não há filtros.»",
  "seo.review1.author": "Ilya, SEO Team Lead",
  "seo.review2.text":
    "«Os clientes começaram a exigir verificação de IA no Originality.ai. Estava cansada de reescrever à mão. Isso economiza horas: colo, 15 segundos e o texto está vivo.»",
  "seo.review2.author": "Elena, copywriter comercial",

  "seo.faq.title": "Perguntas dos webmasters",
  "seo.faq.1.q": "A humanização afeta a densidade de palavras-chave?",
  "seo.faq.1.a":
    "A semântica básica se mantém. O HomoText foca em reconstruir a sintaxe e substituir construções de enchimento. Reescreva o texto de IA sem rastros e revise no seu analisador de SEO antes de publicar.",
  "seo.faq.2.q": "O texto passa no Originality.ai e em outros detectores rígidos?",
  "seo.faq.2.a":
    "Sim. O algoritmo é ajustado para passar pelos detectores anti-IA modernos elevando a entropia — a imprevisibilidade — do texto.",
  "seo.faq.3.q": "Vocês têm API para processamento em massa?",
  "seo.faq.3.a":
    "Ainda não há API pública: o processamento é feito pelo site, pelo bot do Telegram e pela extensão do Chrome. Se precisar de volumes industriais, escreva para @homotext_support e conversamos.",

  "seo.cta.title": "Proteja seu conteúdo dos filtros",
  "seo.cta.text":
    "Cadastre-se e receba seus primeiros limites grátis. Um removedor de detecção de IA para SEO: humanize seu texto e passe em qualquer detector.",
  "seo.cta.button": "Começar",
  "seo.backHome": "← Voltar ao início",
  "footer.seo": "Para SEO e copywriters",

  // ─── Cluster «Antidetector de ChatGPT» (/chatgpt-bypass) ────────────────
  "meta.bypass.title":
    "Humanizador de texto do ChatGPT — remove marcas de IA e passa no ZeroGPT | HomoText",
  "meta.bypass.description":
    "Cansado do estilo do ChatGPT? Humanize texto do ChatGPT: o HomoText tira o enchimento e a marca de máquina para que soe humano.",

  "bypass.h1": "Humanize texto do ChatGPT — faça soar humano",
  "bypass.subtitle":
    "Converta texto do ChatGPT em humano: saem as marcas de IA, as frases feitas e a estrutura previsível dos modelos da OpenAI e da Anthropic.",
  "bypass.demoPlaceholder":
    "Cole uma resposta do ChatGPT ou do Claude (até 1000 caracteres)...",

  "bypass.pain.title": "Por que o texto de IA é tão fácil de detectar",
  "bypass.pain.text":
    "Modelos modernos, como GPT-4o ou Claude 3.5 Sonnet, escrevem corretamente, mas de forma algorítmica. Repetem as mesmas fórmulas (“Vale destacar…”, “Em conclusão…”), mantêm orações do mesmo tamanho e mostram baixa entropia lexical. Além disso, os fornecedores inserem marcas d'água estatísticas invisíveis na escolha das palavras. Qualquer detector — ZeroGPT, GPTZero, Turnitin, Copyleaks — identifica o padrão em um segundo.",

  "bypass.cards.title": "Como funciona o humanizador de textos de IA",
  "bypass.cards.1.title": "Tire a marca d'água do ChatGPT",
  "bypass.cards.1.text":
    "Reescrevemos texto do ChatGPT como um humano: removemos as fórmulas que ele usa e reconstruímos os parágrafos, mantendo o sentido.",
  "bypass.cards.2.title": "Burstiness",
  "bypass.cards.2.text":
    "As pessoas escrevem de forma irregular: orações curtas alternadas com longas. O HomoText reproduz esse ritmo.",
  "bypass.cards.3.title": "Funciona com vários modelos",
  "bypass.cards.3.text":
    "O algoritmo disfarça igualmente bem textos do ChatGPT, Claude, Gemini, DeepSeek e YandexGPT.",
  "bypass.cards.4.title": "O sentido se mantém",
  "bypass.cards.4.text":
    "Diferente dos sinonimizadores baratos, nunca trocamos seus dados, números e terminologia por sinônimos absurdos.",

  "bypass.reviews.title": "Autores e criadores de conteúdo confiam na gente",
  "bypass.review1.text":
    "«Escrevo posts de Telegram com o Claude. Antes os leitores reclamavam do tom plástico. Comecei a passar pelo HomoText e o engajamento e o alcance subiram: o texto ganhou vida.»",
  "bypass.review1.author": "Maxim, SMM manager",
  "bypass.review2.text":
    "«Um ótimo antidetector. Usei para adaptar uma carta de motivação. O ZeroGPT marcava 100% de IA; depois do processamento caiu para 4%.»",
  "bypass.review2.author": "Anna, marketer",

  "bypass.faq.title": "Perguntas sobre passar pelos detectores de IA",
  "bypass.faq.1.q": "Funciona com os modelos mais novos (GPT-4o, Claude 3.5)?",
  "bypass.faq.1.a":
    "Sim. Isto é um humanizador de texto do ChatGPT: o sistema analisa continuamente como os novos modelos geram texto e remove o rastro de máquina até das versões mais avançadas.",
  "bypass.faq.2.q": "Quais idiomas o HomoText suporta?",
  "bypass.faq.2.a":
    "O algoritmo elimina a detecção de IA em russo, inglês, espanhol e português.",
  "bypass.faq.3.q": "Vocês só trocam palavras por sinônimos?",
  "bypass.faq.3.a":
    "Não. A sinonimização simples quebra a lógica do texto e é fácil de detectar. Reescrevemos texto do ChatGPT como um humano, mudando a sintaxe e o ritmo, não as palavras.",

  "bypass.cta.title": "Livre-se dos templates de IA agora",
  "bypass.cta.text":
    "Não sabe como fazer o texto do ChatGPT parecer humano? Cadastre-se — as primeiras tentativas grátis são por nossa conta.",
  "bypass.cta.button": "Humanizar texto",
  "bypass.backHome": "← Voltar ao início",
  "footer.bypass": "Antidetector de ChatGPT",

  // ─── Cluster «Detector de IA» (/ai-detector) ─────────────────────────────
  "meta.detector.title":
    "Detector de IA grátis — verifique se um texto é IA online | HomoText",
  "meta.detector.description":
    "Verifique se um texto foi escrito por IA: pontuação 0–100% e motivos. Grátis, 5 execuções de presente.",

  "detector.h1": "Verificar se um texto é de IA — detector online",
  "detector.subtitle":
    "Cole o texto para ver a probabilidade de IA (0–100%) e o porquê. Se parecer de máquina, humanize já.",
  "detector.demoPlaceholder":
    "Cole o texto que quer verificar (até 1.000 caracteres)...",

  "detector.cards.title": "Como funciona a detecção de IA",
  "detector.cards.1.title": "Pontuação 0–100%",
  "detector.cards.1.text":
    "Mostramos a probabilidade de o texto ter sido gerado por IA e quais sinais apontam para isso.",
  "detector.cards.2.title": "3 motivos",
  "detector.cards.2.text":
    "Não é só um número: destrinchamos clichês, ritmo uniforme e vocabulário que entregam o texto.",
  "detector.cards.3.title": "Humanize em um clique",
  "detector.cards.3.text":
    "Achou rastros de IA? Transforme o texto em escrita natural nesta mesma janela.",

  "detector.faq.title": "Dúvidas sobre detecção de IA",
  "detector.faq.1.q": "O detector de IA é preciso?",
  "detector.faq.1.a":
    "A pontuação é orientativa, não um veredito: detectores podem errar nos dois sentidos. Use como sinal.",
  "detector.faq.2.q": "A verificação de texto com IA é grátis?",
  "detector.faq.2.a":
    "Sim: 5 execuções grátis após entrar com Telegram ou Google, sem cartão.",
  "detector.faq.3.q": "E se meu texto for marcado como IA?",
  "detector.faq.3.a":
    "Passe pelo HomoText: removemos clichês e o ritmo de máquina para que leia como humano.",

  "detector.cta.title": "Verifique seu texto agora",
  "detector.cta.text":
    "Cole seu texto acima para ver o quanto soa a máquina e humanize em um clique.",
  "detector.cta.button": "Verificar texto",
  "detector.backHome": "← Voltar ao início",
  "footer.detector": "Detector de IA",

  // ─── Cluster «Humanizador de texto» (/ai-humanizer) ──────────────────────
  "meta.humanizer.title":
    "Humanizador de texto IA grátis — humanizar texto IA online | HomoText",
  "meta.humanizer.description":
    "Humanizador de texto IA grátis: reescreva o texto do ChatGPT, Claude e Gemini em escrita humana e natural. Humanize texto IA online em um clique.",

  "humanizer.h1": "Humanizador de texto IA — faça o texto soar humano",
  "humanizer.subtitle":
    "Reescreva o texto gerado por IA em escrita humana e natural. Remova clichês de IA e o ritmo mecânico, preservando o sentido. As 5 primeiras execuções são grátis.",
  "humanizer.demoPlaceholder":
    "Cole texto do ChatGPT, Claude ou Gemini (até 1000 caracteres)...",

  "humanizer.cards.title": "Como funciona o humanizador de texto",
  "humanizer.cards.1.title": "Quebra o ritmo mecânico",
  "humanizer.cards.1.text":
    "A IA escreve frases uniformes e previsíveis. Reconstruímos a sintaxe para que se leia como escrita por uma pessoa.",
  "humanizer.cards.2.title": "Remove clichês de IA",
  "humanizer.cards.2.text":
    "As frases feitas e o preenchimento que denunciam o texto são removidos, não apenas trocados por sinônimos.",
  "humanizer.cards.3.title": "Preserva o sentido",
  "humanizer.cards.3.text":
    "Fatos, números e tom permanecem. Só muda a casca robótica.",

  "humanizer.faq.title": "Humanizador de texto IA — perguntas frequentes",
  "humanizer.faq.1.q": "O que é um humanizador de texto IA?",
  "humanizer.faq.1.a":
    "Um serviço que reescreve o texto gerado por IA em linguagem humana natural: remove clichês, equilibra o ritmo e faz o texto soar humano sem mudar o sentido ou os fatos.",
  "humanizer.faq.2.q": "O humanizador de IA é grátis?",
  "humanizer.faq.2.a":
    "Sim: as primeiras 5 execuções são grátis após o cadastro, até 1.500 caracteres cada. Depois, assinatura Pro ou pacotes de tokens.",
  "humanizer.faq.3.q": "Com quais modelos de IA funciona?",
  "humanizer.faq.3.a":
    "Com texto do ChatGPT, Claude, Gemini, DeepSeek e YandexGPT — em português, inglês, espanhol e russo.",

  "humanizer.cta.title": "Humanize seu texto agora mesmo",
  "humanizer.cta.text":
    "Cole seu texto acima: o humanizador remove os clichês de IA e o ritmo mecânico em um clique.",
  "humanizer.cta.button": "Humanizar texto IA",
  "humanizer.backHome": "← Voltar ao início",
  "footer.humanizer": "Humanizador de texto",

  // ─── Cluster «IA indetectável» (/undetectable-ai) ────────────────────────
  "meta.undetectable.title":
    "IA indetectável — faça o texto de IA passar por humano | HomoText",
  "meta.undetectable.description":
    "Reescreva o texto de IA para que não pareça mais gerado: remova as marcas do ChatGPT e do Claude. Texto natural e humano — 5 execuções grátis.",

  "undetectable.h1": "IA indetectável — texto que não parece gerado por IA",
  "undetectable.subtitle":
    "Reescreva o texto de IA em escrita humana e natural, sem pegada mecânica. Remova as marcas do ChatGPT, Claude e Gemini — confira em qualquer detector.",
  "undetectable.demoPlaceholder":
    "Cole um texto que um detector marca como IA (até 1000 caracteres)...",

  "undetectable.cards.title": "Por que os detectores marcam seu texto",
  "undetectable.cards.1.title": "Baixa perplexidade",
  "undetectable.cards.1.text":
    "O modelo escolhe a palavra mais provável, então o texto fica suave e previsível demais. Adicionamos variedade léxica viva.",
  "undetectable.cards.2.title": "Ritmo uniforme",
  "undetectable.cards.2.text":
    "Humanos escrevem de forma irregular: frases curtas ao lado de longas. Devolvemos esse ritmo natural e desigual.",
  "undetectable.cards.3.title": "Construções prontas",
  "undetectable.cards.3.text":
    "Frases de preenchimento e clichês denunciam o texto. Nós as removemos, sem caracteres ocultos nem truques.",

  "undetectable.faq.title": "IA indetectável — perguntas frequentes",
  "undetectable.faq.1.q": "O que é IA indetectável?",
  "undetectable.faq.1.a":
    "Texto reescrito para não ser distinguido com segurança da escrita humana: sem ritmo mecânico, sem clichês, sem marcas de modelo.",
  "undetectable.faq.2.q": "A IA indetectável pode ser detectada?",
  "undetectable.faq.2.a":
    "Os detectores evoluem constantemente, então não há garantia de 100%. Mas removemos exatamente os sinais que eles procuram (perplexidade e explosões), então o texto passa de forma natural. Confira em qualquer detector.",
  "undetectable.faq.3.q": "É legal?",
  "undetectable.faq.3.a":
    "Sim. O HomoText é um editor de estilo legal: torna seu rascunho natural e legível em vez de enganar verificadores com truques técnicos.",

  "undetectable.cta.title": "Faça seu texto soar humano",
  "undetectable.cta.text":
    "Cole seu texto acima: removemos a pegada mecânica para que ele deixe de parecer gerado por IA.",
  "undetectable.cta.button": "Humanizar texto IA",
  "undetectable.backHome": "← Voltar ao início",
  "footer.undetectable": "IA indetectável",

  // ─── Conta (/account) ───────────────────────────────────────────────────
  "meta.account.title": "Conta — HomoText",
  "meta.account.description":
    "Saldo de tokens, tentativas grátis restantes e pacotes para recarregar.",
  "topup.title": "Conta",
  "topup.balance": "Saldo: {n} tokens",
  "topup.free": "Tentativas grátis: {n}",
  "topup.packs": "Recarregar tokens",
  "topup.needLogin": "Entre no site para ver seu saldo e recarregar tokens.",
  "topup.login": "Entrar no site",
  "topup.error": "Não foi possível carregar os dados. Atualize a página.",
  "topup.back": "← Voltar ao início",

  // ─── Suporte (/support) ─────────────────────────────────────────────────
  "meta.support.title": "Suporte — HomoText",
  "meta.support.description":
    "Como falar com o suporte do HomoText: Telegram e email. Ajudamos com confirmação de e-mail, compra de tokens e acesso pela extensão.",
  "support.title": "Suporte",
  "support.intro":
    "Escreva por qualquer canal — normalmente respondemos em um dia útil. Conte o que aconteceu e anexe uma captura: assim resolvemos mais rápido.",
  "support.tgLabel": "Telegram",
  "support.tgValue": "@homotext_support",
  "support.tgNote": "Canal mais rápido, respondido por uma pessoa.",
  "support.emailLabel": "Email",
  "support.emailValue": "svjatoslav0312@gmail.com",
  "support.emailNote": "Se precisar de resposta oficial ou anexar documentos.",
  "support.faqTitle": "Pedidos frequentes",
  "support.f1q": "O e-mail com o código de confirmação não chega",
  "support.f1a":
    "Verifique a pasta de spam e se o endereço está sem erros. O código vale 10 minutos; peça outro em «Enviar código novamente». Se nada chegar em uma hora, fale com a gente no Telegram e confirmamos o endereço manualmente.",
  "support.f2q": "Paguei tokens e o saldo não mudou",
  "support.f2a":
    "Envie a data, o valor e os 4 últimos dígitos do cartão (nunca precisamos do número completo). Vamos checar o pagamento com o provedor e creditar os tokens manualmente se a notificação se perdeu.",
  "support.f3q": "A extensão não entra na conta",
  "support.f3a":
    "Com email e senha, confira o layout do teclado e o Caps Lock. Com Telegram ou Google, garanta que o bloqueador de pop-ups não está cortando a janela. Uma captura do texto do erro ajuda.",
  "support.f4q": "Como excluo minha conta e meus dados",
  "support.f4a":
    "Escreva para o suporte a partir do endereço cadastrado. Excluímos a conta, o histórico de processamento e as vinculações, e confirmamos por e-mail. Normalmente leva até 30 dias.",
  "support.dataTitle": "Dados pessoais",
  "support.dataText":
    "Como armazenamos e tratamos os dados está na política de privacidade e na oferta.",
  "support.privacy": "Política de privacidade",
  "support.oferta": "Oferta",
  "support.back": "← Voltar ao início",

  // ─── Blog (/blog) ───────────────────────────────────────────────────────
  "meta.blog.title": "Blog — HomoText",
  "meta.blog.description":
    "Guias e artigos sobre humanizar texto de IA, passar pelos detectores e proteger o conteúdo dos filtros.",
  "blog.title": "Blog",
  "blog.subtitle": "Guias para trabalhar com texto de IA e proteger seu conteúdo.",
  "blog.readMore": "Ler",
  "blog.backToBlog": "← Todos os artigos",
  "blog.empty": "Nada aqui ainda — os artigos chegam em breve.",

  // ─── Estúdio de texto ───────────────────────────────────────────────────
  "tools.humanize": "Humanizar",
  "tools.paraphrase": "Parafrasear",
  "tools.summarize": "Resumir",
  "tools.expand": "Expandir",
  "tools.generate": "Gerar",
  "tools.detect": "Detector de IA",
  "tools.grammar": "Gramática",
  "tools.humanizeDesc": "Reescreve o texto de IA como escrita humana natural: tira os clichês e o ritmo uniforme, mantendo o sentido.",
  "tools.paraphraseDesc": "Diz a mesma coisa com outras palavras, mantendo sentido e tom; as palavras alteradas são destacadas com alternativas.",
  "tools.summarizeDesc": "Condensa o texto nas ideias e fatos principais — cerca de um quarto do tamanho.",
  "tools.expandDesc": "Desenvolve a ideia: adiciona explicações, exemplos e contexto.",
  "tools.generateDesc": "Escreve um texto novo do zero a partir do seu tema ou briefing (até 2000 caracteres).",
  "tools.detectDesc": "Estima a probabilidade de o texto ter sido escrito por IA (0–100 %) e explica por quê.",
  "tools.grammarDesc": "Corrige ortografia e pontuação sem mudar o sentido e lista as correções.",
  "tools.humanizeRun": "Humanizar",
  "tools.paraphraseRun": "Parafrasear",
  "tools.summarizeRun": "Resumir",
  "tools.expandRun": "Expandir",
  "tools.generateRun": "Gerar",
  "tools.detectRun": "Verificar IA",
  "tools.grammarRun": "Verificar gramática",
  "tools.subscriptionRequired": "As ferramentas pagas exigem uma assinatura ativa.",
  "tools.subscribe": "Assinar",
  "tools.paidOnly": "Pro",
  "tools.requireAuth": "Entre para usar esta ferramenta.",
  "tools.topic": "Tema ou briefing",
  "tools.topicPlaceholder": "Ex.: um post de Telegram sobre um lançamento…",
  "tools.changes": "Mudanças",
  "tools.alternatives": "Alternativas",
  "tools.score": "Probabilidade de IA",
  "tools.detectDisclaimer": "Estimativa heurística do modelo — não é um veredito.",
  "tools.issues": "Correções",
  "editor.edit": "Editor",
  "editor.preview": "Pré-visualização",
  "editor.bold": "Negrito",
  "editor.italic": "Itálico",
  "editor.h2": "Título 2",
  "editor.h3": "Título 3",
  "editor.list": "Lista",
  "editor.quote": "Citação",
  "editor.code": "Código",
  "editor.link": "Link",
}

export default pt
