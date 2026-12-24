/* ==========================================================================
   CONFIGURAÇÕES DO SITE — CHÁ DE CASA NOVA DA GI
   ==========================================================================

   Este é o ÚNICO arquivo que você precisa editar no dia a dia.
   Abra no Bloco de Notas (ou no VS Code), mude o que quiser, salve
   e recarregue a página no navegador.

   Regrinhas para não quebrar nada:
   • Os textos ficam entre aspas "assim". Se o texto tiver aspas dentro,
     use as aspas curvas “ ” ou troque por aspas simples ' '.
   • Não apague as vírgulas no fim das linhas.
   • VALORES: escreva só o número, SEM "R$" e SEM ponto de milhar.
       certo:  valor: 2200      (dois mil e duzentos reais)
       certo:  valor: 89.90     (oitenta e nove reais e noventa centavos)
       ERRADO: valor: 2.200     (o computador entende como R$ 2,20!)
   ========================================================================== */

var CONFIG = {

  /* ------------------------------------------------------------------------
     TEXTOS DA PÁGINA
     ------------------------------------------------------------------------ */
  textos: {
    // Título grande do topo (também aparece na aba do navegador)
    titulo: "Chá de Casa Nova de Gi",

    // Mensagem logo abaixo do título
    mensagem:
      "Gi está de mudança para Brasília! Como ela vai fazer uma longa viagem de carro " +
      "com sua companheira Capitu, não temos como presenteá-la com itens físicos agora. " +
      "Por isso, fique à vontade para escolher um ou mais presentes e enviar o valor " +
      "equivalente por Pix. Ela vai comprar tudo quando chegar lá! 💛",

    // Botão do topo que leva até a lista
    botaoEscolher: "Escolher presentes",

    // Seção "Como funciona"
    comoFuncionaTitulo: "Como funciona",
    passos: [
      { icone: "🎁", texto: "Escolha um ou mais presentes" },
      { icone: "🛒", texto: "Abra o carrinho e confira o total" },
      { icone: "💸", texto: "Faça o Pix no valor indicado" },
      { icone: "💬", texto: "Avise a Gi pelo WhatsApp" }
    ],
    observacao:
      "Os valores são estimados. O presente é enviado em dinheiro, e Gi faz as compras em Brasília.",

    // Seção da lista de presentes
    presentesTitulo: "Lista de presentes",
    presentesSubtitulo: "Toque em “Adicionar” nos presentes que você quer dar. Pode escolher quantos quiser!",

    // Rodapé (agradecimento no fim da página)
    rodapeTitulo: "Agradecemos de coração 💛",
    rodape:
      "Cada presente vai virar um pedacinho de lar em Brasília. " +
      " Que bom ter você nesse novo começo! 🏡🐾"
  },

  /* ------------------------------------------------------------------------
     PIX
     O site mostra a chave Pix, o nome de quem recebe e o valor total
     do carrinho. O convidado faz o Pix manualmente com essas informações.
     ------------------------------------------------------------------------ */
  pix: {
    chave: "giovannagraca@hotmail.com",  // chave Pix (e-mail, celular, CPF ou aleatória)
    tipoChave: "e-mail",                  // só para exibir na tela: "e-mail", "celular", "CPF"...
    nomeRecebedor: "Giovanna Graça"       // nome de quem recebe, só para exibir na tela
  },

  /* ------------------------------------------------------------------------
     WHATSAPP
     numero: só números, com 55 (Brasil) + DDD + número. Sem espaços ou "+".
     mensagem: o texto que já vai pronto para a Gi. Não apague as palavras
     entre chaves — o site troca sozinho:
       {nome}  → nome do convidado
       {itens} → lista dos presentes escolhidos, um por linha (sem valores)
       {total} → valor total, ex.: R$ 350,00
     ------------------------------------------------------------------------ */
  whatsapp: {
    numero: "5583996120303",
    mensagem:
      "Oi, Gi! Aqui é {nome} 💛\n" +
      "Acabei de te presentear no seu chá de casa nova com:\n" +
      "\n" +
      "{itens}\n" +
      "\n" +
      "Boa viagem para você e para Capitu! Que essa nova jornada seja incrível 🚗🐾"
  },

  /* ------------------------------------------------------------------------
     CATEGORIAS (aparecem como botões de filtro, nesta ordem)
     ------------------------------------------------------------------------ */
  categorias: [
    { nome: "Cozinha",              emoji: "🍳" },
    { nome: "Mesa e café",          emoji: "☕" },
    { nome: "Eletros",              emoji: "🔌" },
    { nome: "Quarto e banho",       emoji: "🛏️" },
    { nome: "Casa e organização",   emoji: "🏠" },
    { nome: "Para Capitu",          emoji: "🐾" },
    { nome: "Outros", emoji: "😂" }
  ],

  /* ------------------------------------------------------------------------
     LISTA DE PRESENTES
     Para adicionar um presente, copie uma linha inteira, cole embaixo
     e mude os dados. Para remover, apague a linha inteira.
     A "categoria" precisa ser escrita igualzinho a uma das categorias acima.
     ------------------------------------------------------------------------ */
  presentes: [
    // Cozinha
    { nome: "Frigideira antiaderente (20 a 24 cm)", valor: 90, categoria: "Cozinha", emoji: "🍳" },
    { nome: "Panela de pressão (4,5 L)", valor: 160, categoria: "Cozinha", emoji: "🍲" },
    { nome: "Facas: chef, legumes e pão", valor: 120, categoria: "Cozinha", emoji: "🔪" },
    { nome: "Tábuas de corte", valor: 70, categoria: "Cozinha", emoji: "🪵" },
    { nome: "Utensílios de silicone (espátula, colher, concha, escumadeira e pegador)", valor: 90, categoria: "Cozinha", emoji: "🥄" },
    { nome: "Escorredor de macarrão e 2 peneiras", valor: 70, categoria: "Cozinha", emoji: "🍝" },
    { nome: "Assadeiras, forma de bolo e 2 refratários", valor: 150, categoria: "Cozinha", emoji: "🎂" },
    { nome: "Medidores, fouet, espremedor de alho e de limão", valor: 90, categoria: "Cozinha", emoji: "🍋" },
    { nome: "Leiteira, frigideira para tapioca e luva térmica", valor: 120, categoria: "Cozinha", emoji: "🥛" },

    // Mesa e café
    { nome: "Kit café (garrafa térmica e coador)", valor: 110, categoria: "Mesa e café", emoji: "🫖" },
    { nome: "Travessas, saladeira e talheres de servir", valor: 150, categoria: "Mesa e café", emoji: "🥗" },
    { nome: "Jogo americano ou toalha de mesa", valor: 80, categoria: "Mesa e café", emoji: "🍽️" },
    { nome: "Açucareiro, saleiro, galheteiro e manteigueira", valor: 110, categoria: "Mesa e café", emoji: "🧂" },
    { nome: "Potes herméticos para mantimentos e geladeira", valor: 150, categoria: "Mesa e café", emoji: "🫙" },

    // Eletros
    { nome: "Cafeteira", valor: 180, categoria: "Eletros", emoji: "☕" },
    { nome: "Sanduicheira", valor: 100, categoria: "Eletros", emoji: "🥪" },
    { nome: "Air fryer", valor: 350, categoria: "Eletros", emoji: "🍟" },
    { nome: "Micro-ondas", valor: 600, categoria: "Eletros", emoji: "🍿" },
    { nome: "Ferro de passar", valor: 120, categoria: "Eletros", emoji: "👕" },
    { nome: "Aspirador", valor: 250, categoria: "Eletros", emoji: "🧹" },
    { nome: "Ventilador", valor: 180, categoria: "Eletros", emoji: "🌀" },
    { nome: "Ar-condicionado", valor: 2200, categoria: "Eletros", emoji: "❄️" },

    // Quarto e banho
    { nome: "Jogo de lençol", valor: 160, categoria: "Quarto e banho", emoji: "🛏️" },
    { nome: "Roupa de cama (colcha ou edredom)", valor: 200, categoria: "Quarto e banho", emoji: "☁️" },
    { nome: "Travesseiros com capas protetoras", valor: 140, categoria: "Quarto e banho", emoji: "😴" },
    { nome: "Manta ou cobertor leve", valor: 110, categoria: "Quarto e banho", emoji: "🌙" },
    { nome: "Toalhas de banho e de rosto", valor: 130, categoria: "Quarto e banho", emoji: "🛁" },
    { nome: "Cabides e caixas organizadoras", valor: 90, categoria: "Quarto e banho", emoji: "📦" },

    // Casa e organização
    { nome: "Lixeira de pia e lixeira grande", valor: 130, categoria: "Casa e organização", emoji: "🗑️" },
    { nome: "Lixeira de banheiro com tampa", valor: 60, categoria: "Casa e organização", emoji: "🚽" },
    { nome: "Panos de chão", valor: 30, categoria: "Casa e organização", emoji: "🧽" },
    { nome: "Caixa de ferramentas", valor: 130, categoria: "Casa e organização", emoji: "🧰" },
    { nome: "Kit de primeiros socorros", valor: 60, categoria: "Casa e organização", emoji: "🩹" },
    { nome: "Almofadas e tapete", valor: 220, categoria: "Casa e organização", emoji: "🛋️" },
    { nome: "Mantas para o sofá", valor: 90, categoria: "Casa e organização", emoji: "🧶" },
    { nome: "Mesa de estudos", valor: 350, categoria: "Casa e organização", emoji: "📚" },

    // Para Capitu
    { nome: "Cama de Capitu", valor: 150, categoria: "Para Capitu", emoji: "🧺" },
    { nome: "Potes de Capitu", valor: 60, categoria: "Para Capitu", emoji: "🥣" },
    { nome: "Grade de Capitu", valor: 150, categoria: "Para Capitu", emoji: "🚧" },
    { nome: "Brinquedos para Capitu", valor: 50, categoria: "Para Capitu", emoji: "🧸" },

    // Outros
    { nome: "Passagem de avião para Gi voltar logo", valor: 1000, categoria: "Outros", emoji: "✈️" },
    { nome: "Diária na creche para Capitu", valor: 200, categoria: "Outros", emoji: "🎒" },
    { nome: "Psicólogo para Geo que vai sentir saudade", valor: 300, categoria: "Outros", emoji: "🥺" },
    { nome: "Transporte de Capitu para João Pessoa quando Kiara sentir saudade", valor: 200, categoria: "Outros", emoji: "🚐" },
    { nome: "Primeiro jantar no apartamento novo", valor: 70, categoria: "Outros", emoji: "🍕" },
    { nome: "Primeiro uber pro trabalho novo", valor: 30, categoria: "Outros", emoji: "🚕" }
  ]
};
