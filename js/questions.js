/* =========================================================================
       BANCO DE PALAVRAS, CHARADAS E PERGUNTAS DA GINCANA BÍBLICA
       ========================================================================= */
    const PUZZLE_BANK = [
      // 1. PERSONAGENS BÍBLICOS
      { theme: "Personagens Bíblicos", difficulty: "Fácil", category: "PERSONAGEM BÍBLICO", word: "MOISÉS", riddle: "Líder que abriu o Mar Vermelho e recebeu os Dez Mandamentos no monte.", hint: "Foi colocado em um cesto no rio Nilo quando bebê (Êxodo 2–14)." },
      { theme: "Personagens Bíblicos", difficulty: "Fácil", category: "PERSONAGEM BÍBLICO", word: "DANIEL", riddle: "Fui lançado na cova dos leões por orar três vezes ao dia, mas um anjo fechou a boca das feras.", hint: "Interpretou sonhos na Babilônia (Daniel 6:10-22)." },
      { theme: "Personagens Bíblicos", difficulty: "Fácil", category: "PERSONAGEM BÍBLICO", word: "DAVI", riddle: "Jovem pastor de ovelhas que venceu o gigante Golias usando apenas uma funda e uma pedra.", hint: "Filho caçula de Jessé, nascido em Belém (1 Samuel 17:49)." },
      { theme: "Personagens Bíblicos", difficulty: "Fácil", category: "PERSONAGEM BÍBLICO", word: "NOÉ", riddle: "Construiu uma grande arca por ordem de Deus para salvar sua família e os animais do dilúvio.", hint: "Usou madeira de gofer (Gênesis 6:14)." },
      { theme: "Personagens Bíblicos", difficulty: "Intermediário", category: "PERSONAGEM BÍBLICO", word: "SAMUEL", riddle: "Menino que ouviu a voz de Deus no templo e ungiu os dois primeiros reis de Israel.", hint: "Filho de Ana e Elcana, criado pelo sacerdote Eli (1 Samuel 3)." },
      { theme: "Personagens Bíblicos", difficulty: "Intermediário", category: "PERSONAGEM BÍBLICO", word: "RUTE", riddle: "Moabita fiel que disse à sua sogra Noemi: 'O teu povo é o meu povo, o teu Deus é o meu Deus.'", hint: "Colheu espigas nos campos de Boaz (Rute 1:16)." },
      { theme: "Personagens Bíblicos", difficulty: "Intermediário", category: "PERSONAGEM BÍBLICO", word: "ZAQUEU", riddle: "Chefe dos publicanos em Jericó que subiu em uma árvore sicômoro para ver Jesus passar.", hint: "Era de pequena estatura e devolveu quatro vezes o que havia defraudado (Lucas 19:2-8)." },
      { theme: "Personagens Bíblicos", difficulty: "Difícil", category: "PERSONAGEM BÍBLICO", word: "ELIAS", riddle: "Profeta que desafiou os profetas de Baal no Monte Carmelo e subiu ao céu em um redemoinho.", hint: "Apareceu ao lado de Moisés na transfiguração de Jesus (2 Reis 2:11)." },
      { theme: "Personagens Bíblicos", difficulty: "Difícil", category: "PERSONAGEM BÍBLICO", word: "MELQUISEDEQUE", riddle: "Rei de Salém e sacerdote do Deus Altíssimo que abençoou Abraão com pão e vinho.", hint: "Seu nome significa 'Rei de Justiça' (Gênesis 14:18; Hebreus 7)." },

      // 2. ANTIGO TESTAMENTO
      { theme: "Antigo Testamento", difficulty: "Fácil", category: "ANTIGO TESTAMENTO", word: "ADÃO", riddle: "Primeiro homem formado por Deus do pó da terra e colocado no Jardim do Éden.", hint: "Deu nome a todos os animais do campo e aves do céu (Gênesis 2:7-20)." },
      { theme: "Antigo Testamento", difficulty: "Fácil", category: "ANTIGO TESTAMENTO", word: "JONAS", riddle: "Profeta que foi engolido por um grande peixe ao tentar fugir da ordem de pregar em Nínive.", hint: "Orou de dentro do peixe por três dias e três noites (Jonas 1:17)." },
      { theme: "Antigo Testamento", difficulty: "Intermediário", category: "ANTIGO TESTAMENTO", word: "MANÁ", riddle: "Alimento enviado do céu por Deus para sustentar Israel durante quarenta anos no deserto.", hint: "Parecia semente de coentro branca e tinha sabor de bolos de mel (Êxodo 16:31)." },
      { theme: "Antigo Testamento", difficulty: "Intermediário", category: "ANTIGO TESTAMENTO", word: "NEEMIAS", riddle: "Copeiro do rei que liderou a reconstrução dos muros de Jerusalém em apenas 52 dias.", hint: "Trabalhavam com uma mão na obra e outra segurando a arma (Neemias 4:17; 6:15)." },
      { theme: "Antigo Testamento", difficulty: "Difícil", category: "ANTIGO TESTAMENTO", word: "DÉBORA", riddle: "Juíza e profetisa que atendia Israel sob uma palmeira e liderou a vitória ao lado de Baraque.", hint: "Chamada de 'mãe em Israel' no cântico de Juízes 5:7." },
      { theme: "Antigo Testamento", difficulty: "Difícil", category: "ANTIGO TESTAMENTO", word: "BABILÔNIA", riddle: "Grande império para onde Judá foi levado cativo e onde Daniel serviu no palácio real.", hint: "Governada pelo rei Nabucodonosor (Daniel 1:1-6)." },

      // 3. NOVO TESTAMENTO E JESUS
      { theme: "Novo Testamento e Jesus", difficulty: "Fácil", category: "NOVO TESTAMENTO", word: "PEDRO", riddle: "Pescador da Galileia que andou sobre as águas até Jesus e pregou no dia de Pentecostes.", hint: "Seu nome original era Simão, filho de Jonas (Mateus 14:29; Atos 2:14)." },
      { theme: "Novo Testamento e Jesus", difficulty: "Fácil", category: "NOVO TESTAMENTO", word: "BELÉM", riddle: "Pequena cidade da Judeia onde nasceu Jesus Cristo, cumprindo a profecia de Miqueias.", hint: "Também conhecida como a Cidade de Davi (Lucas 2:4-7)." },
      { theme: "Novo Testamento e Jesus", difficulty: "Intermediário", category: "NOVO TESTAMENTO", word: "LÁZARO", riddle: "Irmão de Marta e Maria que morava em Betânia e foi ressuscitado após quatro dias sepultado.", hint: "Jesus clamou em alta voz: 'Vem para fora!' (João 11:43)." },
      { theme: "Novo Testamento e Jesus", difficulty: "Intermediário", category: "NOVO TESTAMENTO", word: "DAMASCO", riddle: "Cidade para onde Saulo de Tarso viajava quando uma luz do céu o cercou e Jesus falou com ele.", hint: "Ficou três dias sem ver até Ananias orar por ele (Atos 9:3-9)." },
      { theme: "Novo Testamento e Jesus", difficulty: "Difícil", category: "NOVO TESTAMENTO", word: "NICODEMOS", riddle: "Fariseu e mestre em Israel que procurou Jesus à noite e ouviu sobre nascer de novo.", hint: "Ajudou José de Arimateia a sepultar o corpo de Jesus (João 3:1-3; 19:39)." },
      { theme: "Novo Testamento e Jesus", difficulty: "Difícil", category: "NOVO TESTAMENTO", word: "PENTECOSTES", riddle: "Festa judaica em que o Espírito Santo desceu sobre os discípulos reunidos em Jerusalém.", hint: "Quase três mil almas foram batizadas naquele dia (Atos 2:1-41)." },

      // 4. LUGARES, OBJETOS E SÍMBOLOS
      { theme: "Lugares, Objetos e Símbolos", difficulty: "Fácil", category: "LUGAR BÍBLICO", word: "SINAI", riddle: "Monte sagrado onde Moisés subiu para receber de Deus as tábuas dos Dez Mandamentos.", hint: "Também chamado de Monte Horebe (Êxodo 19:20)." },
      { theme: "Lugares, Objetos e Símbolos", difficulty: "Fácil", category: "LUGAR BÍBLICO", word: "JERICÓ", riddle: "Cidade murada cujas muralhas desabaram após Israel rodeá-la por sete dias tocando trombetas.", hint: "Raabe morava nessa cidade e foi poupada (Josué 6:20)." },
      { theme: "Lugares, Objetos e Símbolos", difficulty: "Intermediário", category: "LUGAR BÍBLICO", word: "JORDÃO", riddle: "Rio de Israel em cujas águas Jesus foi batizado por João Batista.", hint: "O Espírito Santo desceu em forma corpórea como pomba (Mateus 3:13-16)." },
      { theme: "Lugares, Objetos e Símbolos", difficulty: "Intermediário", category: "LUGAR BÍBLICO", word: "GETSÊMANI", riddle: "Jardim ao pé do Monte das Oliveiras onde Jesus orou intensamente antes de ser preso.", hint: "Seu suor tornou-se como grandes gotas de sangue (Lucas 22:39-44)." },
      { theme: "Lugares, Objetos e Símbolos", difficulty: "Difícil", category: "OBJETO SAGRADO", word: "CANDELABRO", riddle: "Peça de ouro puro batido com sete lâmpadas colocada no Lugar Santo do Tabernáculo.", hint: "Feito conforme o modelo mostrado a Moisés no monte (Êxodo 25:31)." },
      { theme: "Lugares, Objetos e Símbolos", difficulty: "Difícil", category: "OBJETO SAGRADO", word: "ARCA DA ALIANÇA", riddle: "Caixa de madeira de acácia revestida de ouro que guardava as tábuas da Lei, o maná e a vara de Arão.", hint: "Ficava no Santo dos Santos sobreposta pelo propiciatório (Hebreus 9:4)." },

      // 5. MILAGRES E PARÁBOLAS
      { theme: "Milagres e Parábolas", difficulty: "Fácil", category: "MILAGRES DE JESUS", word: "SILOÉ", riddle: "Tanque em Jerusalém onde Jesus mandou um cego de nascença lavar os olhos após passar lodo neles.", hint: "O nome deste tanque significa 'Enviado' (João 9:7)." },
      { theme: "Milagres e Parábolas", difficulty: "Intermediário", category: "PARÁBOLA DE JESUS", word: "FILHO PRÓDIGO", riddle: "Parábola em que um jovem pede sua parte da herança, gasta tudo em terra distante e volta arrependido.", hint: "O pai correu ao seu encontro, abraçou-o e deu-lhe um anel e vestes novas (Lucas 15:11-32)." },
      { theme: "Milagres e Parábolas", difficulty: "Difícil", category: "MILAGRES DE JESUS", word: "NAIM", riddle: "Cidade da Galileia onde Jesus ressuscitou o filho único de uma viúva ao tocar no esquife.", hint: "Jesus disse: 'Jovem, eu te digo: levanta-te!' (Lucas 7:11-15)." },
      { theme: "Milagres e Parábolas", difficulty: "Difícil", category: "GLÓRIA DE CRISTO", word: "TRANSFIGURAÇÃO", riddle: "Evento no alto monte em que o rosto de Jesus resplandeceu como o sol ao lado de Moisés e Elias.", hint: "Uma voz da nuvem disse: 'Este é o meu Filho amado, em quem me comprazo' (Mateus 17:1-5)." },

      // 6. MULHERES DA BÍBLIA
      { theme: "Mulheres da Bíblia", difficulty: "Fácil", category: "MULHERES DA BÍBLIA", word: "EVA", riddle: "Primeira mulher criada por Deus a partir de uma costela de Adão, chamada 'mãe de todos os viventes'.", hint: "Viveu no Jardim do Éden (Gênesis 2:22; 3:20)." },
      { theme: "Mulheres da Bíblia", difficulty: "Fácil", category: "MULHERES DA BÍBLIA", word: "MIRIÃ", riddle: "Irmã mais velha de Moisés e Arão que vigiou o cesto no rio Nilo e liderou os cânticos após o Mar Vermelho.", hint: "Tocou tamborim celebrando o livramento do Senhor (Êxodo 15:20)." },
      { theme: "Mulheres da Bíblia", difficulty: "Intermediário", category: "MULHERES DA BÍBLIA", word: "RAABE", riddle: "Moradora de Jericó que escondeu os dois espias de Israel e pendurou um cordão de fio de escarlata na janela.", hint: "Foi poupada com toda a sua família na queda dos muros (Josué 2:18; 6:25)." },
      { theme: "Mulheres da Bíblia", difficulty: "Intermediário", category: "MULHERES DA BÍBLIA", word: "ESTER", riddle: "Rainha judia na Pérsia que jejuou por três dias e arriscou a vida diante do rei Assuero para salvar seu povo.", hint: "Seu nome hebraico era Hadassa (Ester 2:7; 4:16)." },
      { theme: "Mulheres da Bíblia", difficulty: "Difícil", category: "MULHERES DA BÍBLIA", word: "PRISCILA", riddle: "Esposa de Áquila que fazia tendas com Paulo e ajudou a instruir o pregador Apolo nas Escrituras.", hint: "Citada em Atos 18:2, 26 e nas cartas do apóstolo Paulo." },
      { theme: "Mulheres da Bíblia", difficulty: "Difícil", category: "MULHERES DA BÍBLIA", word: "LÍDIA", riddle: "Vendedora de púrpura da cidade de Tiatira que teve o coração aberto pelo Senhor ao ouvir Paulo em Filipos.", hint: "Primeira convertida registrada na Europa (Atos 16:14-15)." },

      // 7. PROFETAS E REIS
      { theme: "Profetas e Reis", difficulty: "Fácil", category: "REIS DE ISRAEL", word: "SAUL", riddle: "Primeiro rei de Israel, da tribo de Benjamim, ungido pelo profeta Samuel.", hint: "Era mais alto que todo o povo desde os ombros para cima (1 Samuel 9:2; 10:1)." },
      { theme: "Profetas e Reis", difficulty: "Fácil", category: "PROFETAS", word: "ELISEU", riddle: "Sucessor do profeta Elias que pediu porção dobrada do seu espírito e aconselhou Naamã a mergulhar no Jordão.", hint: "Viu Elias subir ao céu em uma carruagem de fogo (2 Reis 2:9; 5:10)." },
      { theme: "Profetas e Reis", difficulty: "Intermediário", category: "PROFETAS", word: "JEREMIAS", riddle: "Conhecido como o 'profeta chorão', anunciou o exílio na Babilônia e escreveu o livro de Lamentações.", hint: "Chamado por Deus ainda jovem (Jeremias 1:5-7)." },
      { theme: "Profetas e Reis", difficulty: "Intermediário", category: "PROFETAS", word: "EZEQUIEL", riddle: "Profeta do exílio que teve a visão de um grande vale cheio de ossos secos que voltaram à vida.", hint: "Teve suas visões junto ao rio Quebar (Ezequiel 1:1; 37:1-10)." },
      { theme: "Profetas e Reis", difficulty: "Difícil", category: "REIS DE JUDÁ", word: "EZEQUIAS", riddle: "Rei de Judá que adoeceu mortalmente, orou chorando com o rosto virado para a parede e ganhou mais 15 anos de vida.", hint: "A sombra do relógio retrocedeu dez graus como sinal de Deus (2 Reis 20:1-11)." },
      { theme: "Profetas e Reis", difficulty: "Difícil", category: "LÍDERES DO RETORNO", word: "ZOROBABEL", riddle: "Governador de Judá que liderou o retorno do exílio e iniciou a reconstrução do segundo Templo.", hint: "Encorajado pelos profetas Ageu e Zacarias (Esdras 3:8; Ageu 1:14)." },

      // 8. LIVROS, VERSÍCULOS E EVANGELHO
      { theme: "Livros, Versículos e Evangelho", difficulty: "Fácil", category: "LIVROS DA BÍBLIA", word: "APOCALIPSE", riddle: "Último livro da Bíblia Sagrada, que revela a vitória final de Cristo e a Nova Jerusalém.", hint: "Escrito pelo apóstolo João na ilha de Patmos (Apocalipse 1:1-9)." },
      { theme: "Livros, Versículos e Evangelho", difficulty: "Intermediário", category: "ARMADURA DE DEUS", word: "ESCUDO DA FÉ", riddle: "Peça da Armadura de Deus em Efésios 6 com a qual podemos apagar todos os dardos inflamados do maligno.", hint: "Registrado em Efésios 6:16." },
      { theme: "Livros, Versículos e Evangelho", difficulty: "Intermediário", category: "ESTRUTURA BÍBLICA", word: "PENTATEUCO", riddle: "Conjunto dos cinco primeiros livros da Bíblia: Gênesis, Êxodo, Levítico, Números e Deuteronômio.", hint: "Também chamados de Livros da Lei ou Torá." },
      { theme: "Livros, Versículos e Evangelho", difficulty: "Difícil", category: "ARMADURA DE DEUS", word: "ESPADA DO ESPÍRITO", riddle: "Única arma de ataque da Armadura de Deus em Efésios 6:17, que representa a Palavra de Deus.", hint: "Mais penetrante que qualquer espada de dois gumes (Efésios 6:17; Hebreus 4:12)." }
    ];

    const QUIZ_QUESTIONS = [
      { theme: "Personagens Bíblicos", q: "Qual era o nome hebraico da rainha Ester, criada por seu primo Mardoqueu?", options: ["Hadassa", "Débora", "Noemi", "Priscila"], answer: "Hadassa" },
      { theme: "Personagens Bíblicos", q: "Quem foi escolhido para ocupar o lugar de Judas Iscariotes entre os doze apóstolos?", options: ["Matias", "Barnabé", "Estêvão", "Silas"], answer: "Matias" },
      { theme: "Personagens Bíblicos", q: "Qual discípulo duvidou da ressurreição de Jesus até ver as marcas dos cravos em suas mãos?", options: ["Tomé", "Filipe", "André", "Bartolomeu"], answer: "Tomé" },
      { theme: "Antigo Testamento", q: "Durante quantos dias e quantas noites choveu sobre a terra no dilúvio?", options: ["40 dias e 40 noites", "7 dias e 7 noites", "120 dias e 120 noites", "30 dias e 30 noites"], answer: "40 dias e 40 noites" },
      { theme: "Antigo Testamento", q: "O que o rei Salomão pediu a Deus quando o Senhor lhe apareceu em sonho em Gibeom?", options: ["Sabedoria para julgar o povo", "Riquezas e ouro", "Longa vida", "Vitória sobre todos os inimigos"], answer: "Sabedoria para julgar o povo" },
      { theme: "Antigo Testamento", q: "Qual era o nome do pai de Abraão, que saiu de Ur dos caldeus?", options: ["Tera", "Naor", "Harã", "Ló"], answer: "Tera" },
      { theme: "Antigo Testamento", q: "Quantas voltas ao redor de Jericó o povo de Israel deu no sétimo dia?", options: ["Sete voltas", "Uma volta", "Três voltas", "Doze voltas"], answer: "Sete voltas" },
      { theme: "Novo Testamento e Jesus", q: "Qual foi o primeiro milagre público de Jesus, realizado em um casamento em Caná?", options: ["Transformar água em vinho", "Multiplicar pães e peixes", "Acalmar a tempestade", "Curar o cego Bartimeu"], answer: "Transformar água em vinho" },
      { theme: "Novo Testamento e Jesus", q: "Quem escreveu o terceiro Evangelho e também o livro de Atos dos Apóstolos?", options: ["Lucas", "Marcos", "João", "Pedro"], answer: "Lucas" },
      { theme: "Novo Testamento e Jesus", q: "Em qual ilha o apóstolo João estava exilado quando recebeu as visões do Apocalipse?", options: ["Patmos", "Creta", "Chipre", "Malta"], answer: "Patmos" },
      { theme: "Novo Testamento e Jesus", q: "Qual era a profissão de Mateus antes de ser chamado por Jesus para segui-lo?", options: ["Coletor de impostos (publicano)", "Pescador", "Carpinteiro", "Médico"], answer: "Coletor de impostos (publicano)" },
      { theme: "Milagres e Parábolas", q: "Quantos pães e quantos peixes Jesus usou para alimentar quase cinco mil homens?", options: ["5 pães e 2 peixes", "7 pães e 3 peixes", "3 pães e 5 peixes", "2 pães e 5 peixes"], answer: "5 pães e 2 peixes" },
      { theme: "Milagres e Parábolas", q: "Por quantos anos sofria a mulher curada ao tocar na orla das vestes de Jesus?", options: ["12 anos", "7 anos", "18 anos", "38 anos"], answer: "12 anos" },
      { theme: "Milagres e Parábolas", q: "Na parábola das Dez Virgens, o que as cinco prudentes levaram além das lâmpadas?", options: ["Azeite em suas vasilhas", "Tochas extras", "Pão e água", "Prata e ouro"], answer: "Azeite em suas vasilhas" },
      { theme: "Mulheres da Bíblia", q: "Qual mulher orou com lágrimas em Siló pedindo um filho e consagrou Samuel ao Senhor?", options: ["Ana", "Sara", "Rebeca", "Raquel"], answer: "Ana" },
      { theme: "Mulheres da Bíblia", q: "Qual discípula de Jope, conhecida pelas túnicas que costurava, foi ressuscitada por Pedro?", options: ["Dorcas (Tabita)", "Marta", "Lídia", "Rode"], answer: "Dorcas (Tabita)" },
      { theme: "Profetas e Reis", q: "Com quantos anos de idade o bom rei Josias começou a reinar em Judá?", options: ["8 anos", "12 anos", "18 anos", "25 anos"], answer: "8 anos" },
      { theme: "Profetas e Reis", q: "Qual rei da Babilônia sonhou com uma estátua de cabeça de ouro e pés de ferro e barro?", options: ["Nabucodonosor", "Belsazar", "Dario", "Ciro"], answer: "Nabucodonosor" },
      { theme: "Livros, Versículos e Evangelho", q: "Quantos livros compõem a Bíblia Sagrada completa (39 no AT e 27 no NT)?", options: ["66 livros", "70 livros", "60 livros", "72 livros"], answer: "66 livros" },
      { theme: "Livros, Versículos e Evangelho", q: "Qual carta do Novo Testamento apresenta as nove virtudes do Fruto do Espírito?", options: ["Gálatas", "Efésios", "Filipenses", "Colossenses"], answer: "Gálatas" },
      { theme: "Livros, Versículos e Evangelho", q: "Qual livro do Novo Testamento contém o capítulo 11, conhecido como Galeria dos Heróis da Fé?", options: ["Hebreus", "Romanos", "Tiago", "1 Pedro"], answer: "Hebreus" }
    ];

    const MODE_META = {
      roleta: { icon: '🎡', label: 'Roleta das Letras' },
      quiz: { icon: '⚡', label: 'Quiz Bíblico' },
      caca_palavras: { icon: '🔍', label: 'Caça-Palavras Bíblico' },
      passa_repassa: { icon: '🔔', label: 'Passa ou Repassa' }
    };

    const MISTO_SEQUENCE = ['roleta', 'quiz', 'caca_palavras', 'passa_repassa'];
