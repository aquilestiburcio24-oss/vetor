/* Vetor — biblioteca de exercícios (conteúdo didático)
   eq: puxada, remada, legpress, crossover, barra, banco, inclinavel, cavalete, anilhas, halteres, bike, colchonete, bola
   step: tipo de incremento de carga (halteres | barra | cabo | maquina | corporal)
   stress: regiões articulares mais solicitadas (lombar, joelho, ombro, cotovelo, punho, quadril, pescoco) */
(function () {
  const X = [
    {
      id: 'supino-barra', nome: 'Supino reto com barra', grupo: 'Peito', prim: ['peitoral'], sec: ['deltoide_ant', 'triceps'],
      eq: ['barra', 'banco', 'cavalete', 'anilhas'], tipo: 'composto', step: 'barra', stress: ['ombro', 'punho'], reps: [6, 10], rest: 120,
      exec: {
        corpo: 'Deite com os olhos logo abaixo da barra. Glúteos, ombros e cabeça apoiados no banco durante toda a série.',
        maos: 'Pegada um pouco mais larga que os ombros, punhos alinhados sobre os antebraços (sem dobrar para trás). Pés firmes no chão, levemente atrás dos joelhos.',
        coluna: 'Mantenha a curvatura natural da lombar (um pequeno arco é normal). Escápulas levemente aproximadas e "encaixadas" no banco.',
        inicio: 'Retire a barra do suporte com os braços estendidos e posicione-a sobre a linha dos ombros.',
        desc: 'Desça a barra de forma controlada (cerca de 2 segundos) até tocar levemente a parte baixa do peito. Os cotovelos ficam a aproximadamente 45–70° do tronco, não abertos a 90°.',
        sub: 'Empurre a barra para cima e levemente em direção aos ombros, sem tirar os glúteos do banco.',
        resp: 'Inspire antes de descer e mantenha o tronco firme; expire ao passar do ponto mais difícil da subida.',
        fim: 'Estenda os cotovelos sem "travar" com impacto. Ao final da série, recoloque a barra no suporte encostando-a nas colunas antes de soltar.'
      },
      erros: [['Quicar a barra no peito', 'Desça controlando e faça uma pausa breve ao tocar.'], ['Cotovelos abertos a 90°', 'Aproxime os cotovelos do tronco (cerca de 45–70°).'], ['Tirar o quadril do banco', 'Reduza a carga e mantenha glúteos apoiados.'], ['Punhos dobrados para trás', 'Apoie a barra na base da palma, alinhada ao antebraço.']],
      riscos: ['Sobrecarga no ombro com cotovelos muito abertos ou amplitude excessiva.', 'Risco de a barra ficar presa sobre o peito se você falhar sozinho — o principal risco deste exercício.'],
      dicas: ['Treinando sozinho: ajuste as travas de segurança do cavalete logo abaixo da altura do peito ou peça auxílio de alguém.', 'Não treine até a falha no supino com barra sem auxílio ou travas — pare com 1–3 repetições "sobrando".', 'Use presilhas nas anilhas e não prenda as presilhas se treinar sem travas (permite inclinar e soltar as anilhas numa emergência).'],
      alts: ['supino-halteres', 'flexao-bracos', 'crucifixo-crossover']
    },
    {
      id: 'supino-halteres', nome: 'Supino reto com halteres', grupo: 'Peito', prim: ['peitoral'], sec: ['deltoide_ant', 'triceps'],
      eq: ['halteres', 'banco'], tipo: 'composto', step: 'halteres', stress: ['ombro'], reps: [8, 12], rest: 105,
      exec: {
        corpo: 'Sente na ponta do banco com os halteres apoiados nas coxas; deite levando-os junto ao peito.',
        maos: 'Pegada pronada ou levemente neutra, halteres na linha do meio do peito. Pés firmes no chão.',
        coluna: 'Curvatura natural da lombar, escápulas levemente aproximadas, cabeça apoiada.',
        inicio: 'Estenda os braços com os halteres sobre o peito, um próximo ao outro.',
        desc: 'Desça os halteres em arco suave até a lateral do peito, cotovelos a cerca de 45–70° do tronco, sentindo o alongamento sem dor.',
        sub: 'Empurre para cima aproximando os halteres no topo, sem bater um no outro.',
        resp: 'Inspire na descida, expire na subida.',
        fim: 'Ao terminar, traga os halteres ao peito e sente-se apoiando-os nas coxas (evite soltá-los para os lados).'
      },
      erros: [['Descer além do confortável', 'Pare quando sentir bom alongamento, antes de qualquer desconforto no ombro.'], ['Halteres instáveis', 'Use carga que permita controle total; desça mais devagar.'], ['Abrir demais os cotovelos', 'Mantenha os cotovelos levemente voltados aos pés.']],
      riscos: ['Desconforto anterior no ombro com amplitude excessiva.', 'Lesão por queda dos halteres ao sair da posição de forma desorganizada.'],
      dicas: ['É a alternativa mais segura ao supino com barra quando se treina sem auxílio: basta soltar os halteres ao lado em caso de falha.', 'Aumente a carga em pequenos saltos (o menor incremento dos halteres disponíveis).'],
      alts: ['supino-barra', 'flexao-bracos', 'supino-inclinado-halteres']
    },
    {
      id: 'supino-inclinado-halteres', nome: 'Supino inclinado com halteres', grupo: 'Peito', prim: ['peitoral'], sec: ['deltoide_ant', 'triceps'],
      eq: ['halteres', 'inclinavel'], tipo: 'composto', step: 'halteres', stress: ['ombro'], reps: [8, 12], rest: 105,
      exec: {
        corpo: 'Ajuste o encosto a cerca de 30°. Sente com o quadril no fundo do assento e as costas apoiadas.',
        maos: 'Halteres na altura da parte superior do peito, pegada pronada ou levemente neutra. Pés firmes no chão.',
        coluna: 'Lombar em posição natural apoiada; não arqueie excessivamente para "transformar" em supino reto.',
        inicio: 'Estenda os braços com os halteres acima da parte superior do peito.',
        desc: 'Desça controlando até a altura do peito alto, cotovelos levemente abaixo da linha dos ombros.',
        sub: 'Empurre para cima e levemente para dentro.',
        resp: 'Inspire na descida, expire na subida.',
        fim: 'Leve os halteres às coxas ao terminar, sentando-se com controle.'
      },
      erros: [['Inclinação alta demais (acima de 45°)', 'Use cerca de 30°: inclinações altas transferem o trabalho para os ombros.'], ['Arquear a lombar', 'Mantenha o quadril e as costas no banco.']],
      riscos: ['Sobrecarga de ombro com amplitude exagerada ou cotovelos muito abertos.'],
      dicas: ['Só utilize se o banco da academia permitir inclinação estável e travada.', 'Sem banco inclinável, use supino reto com halteres ou flexão de braços.'],
      alts: ['supino-halteres', 'flexao-bracos', 'crucifixo-crossover']
    },
    {
      id: 'flexao-bracos', nome: 'Flexão de braços', grupo: 'Peito', prim: ['peitoral'], sec: ['triceps', 'deltoide_ant', 'abdomen'],
      eq: [], tipo: 'composto', step: 'corporal', bw: true, stress: ['ombro', 'punho'], reps: [8, 15], rest: 75,
      exec: {
        corpo: 'Apoie mãos e pontas dos pés, corpo em linha reta da cabeça aos calcanhares.',
        maos: 'Mãos um pouco mais abertas que os ombros, dedos para frente. Pés juntos ou levemente afastados.',
        coluna: 'Abdômen e glúteos contraídos para não deixar o quadril cair nem subir.',
        inicio: 'Braços estendidos, ombros sobre as mãos.',
        desc: 'Desça o peito em direção ao chão com cotovelos a cerca de 45° do tronco.',
        sub: 'Empurre o chão até estender os braços, mantendo o corpo alinhado.',
        resp: 'Inspire na descida, expire na subida.',
        fim: 'Termine com braços estendidos e tronco alinhado.'
      },
      erros: [['Quadril caindo', 'Contraia abdômen e glúteos; reduza a amplitude se necessário.'], ['Cabeça projetada à frente', 'Olhe para o chão, pescoço alinhado.']],
      riscos: ['Desconforto em punhos (use halteres como apoio para manter o punho neutro).'],
      dicas: ['Para progredir: aumente repetições, desça mais devagar ou faça uma pausa embaixo.', 'Para facilitar: apoie as mãos no banco (flexão inclinada).'],
      alts: ['supino-halteres', 'supino-barra']
    },
    {
      id: 'crucifixo-crossover', nome: 'Crucifixo no crossover', grupo: 'Peito', prim: ['peitoral'], sec: ['deltoide_ant'],
      eq: ['crossover'], tipo: 'isolado', step: 'cabo', stress: ['ombro'], reps: [12, 15], rest: 60,
      exec: {
        corpo: 'Polias na altura dos ombros ou um pouco acima. Fique no centro, um passo à frente, tronco levemente inclinado.',
        maos: 'Segure as alças com os cotovelos levemente flexionados (fixos durante todo o movimento). Pés paralelos na largura do quadril ou levemente escalonados para equilíbrio.',
        coluna: 'Coluna neutra, abdômen firme, sem balançar o tronco.',
        inicio: 'Braços abertos, sentindo leve alongamento no peito.',
        desc: 'Retorne abrindo os braços em arco, controlando a volta até a linha do corpo.',
        sub: 'Feche os braços em arco, como se fosse abraçar uma árvore, até as mãos se aproximarem à frente do corpo.',
        resp: 'Expire ao fechar, inspire ao abrir.',
        fim: 'Aproxime as mãos sem bater as alças e mantenha 1 segundo de contração.'
      },
      erros: [['Dobrar e estender os cotovelos (vira um supino)', 'Fixe o ângulo do cotovelo.'], ['Abrir além da linha do corpo', 'Pare quando os braços ficarem alinhados ao tronco.']],
      riscos: ['Estresse anterior no ombro com alongamento excessivo e carga alta.'],
      dicas: ['Exercício de isolamento: priorize controle e contração, com 1–3 repetições de reserva.'],
      alts: ['supino-halteres', 'flexao-bracos']
    },
    {
      id: 'puxada-alta', nome: 'Puxada alta (pegada aberta)', grupo: 'Costas', prim: ['dorsais'], sec: ['biceps', 'romboides', 'deltoide_post'],
      eq: ['puxada'], tipo: 'composto', step: 'cabo', stress: ['ombro', 'cotovelo'], reps: [8, 12], rest: 90,
      exec: {
        corpo: 'Sente com as coxas firmes sob o apoio, pés no chão.',
        maos: 'Pegada pronada um pouco mais larga que os ombros.',
        coluna: 'Tronco levemente inclinado para trás (10–20°), peito "aberto", sem balançar.',
        inicio: 'Braços estendidos acima da cabeça, ombros levemente elevados pelo peso.',
        desc: 'Retorne a barra para cima controlando até estender os braços, deixando as escápulas subirem no final.',
        sub: 'Puxe a barra em direção à parte alta do peito, levando os cotovelos para baixo e para trás.',
        resp: 'Expire ao puxar, inspire ao retornar.',
        fim: 'Pause brevemente com a barra próxima ao peito e as escápulas "para baixo".'
      },
      erros: [['Puxar atrás da nuca', 'Puxe sempre à frente, em direção ao peito.'], ['Jogar o tronco para trás para ganhar impulso', 'Reduza a carga e mantenha a inclinação constante.'], ['Encurtar a amplitude', 'Estenda os braços totalmente em cima.']],
      riscos: ['Desconforto no ombro com puxada atrás da nuca.', 'Sobrecarga lombar ao usar impulso do tronco.'],
      dicas: ['Pense em "levar os cotovelos ao bolso de trás".', 'Ajuste o apoio das coxas antes de começar.'],
      alts: ['puxada-supinada', 'remada-baixa']
    },
    {
      id: 'puxada-supinada', nome: 'Puxada alta (pegada supinada fechada)', grupo: 'Costas', prim: ['dorsais'], sec: ['biceps', 'romboides'],
      eq: ['puxada'], tipo: 'composto', step: 'cabo', stress: ['cotovelo', 'punho'], reps: [8, 12], rest: 90,
      exec: {
        corpo: 'Sente com as coxas firmes sob o apoio, pés no chão.',
        maos: 'Palmas voltadas para você, mãos na largura dos ombros (ou use o triângulo para pegada neutra).',
        coluna: 'Tronco levemente inclinado para trás, coluna neutra.',
        inicio: 'Braços estendidos acima da cabeça.',
        desc: 'Retorne controlando até estender os braços.',
        sub: 'Puxe em direção à parte alta do peito, cotovelos descendo junto ao tronco.',
        resp: 'Expire ao puxar, inspire ao retornar.',
        fim: 'Breve pausa com a barra próxima ao peito.'
      },
      erros: [['Puxar só com os braços', 'Inicie o movimento trazendo as escápulas para baixo.'], ['Balançar o tronco', 'Reduza a carga.']],
      riscos: ['Desconforto em cotovelos ou punhos com pegada supinada — use a pegada neutra se ocorrer.'],
      dicas: ['Varia o estímulo em relação à pegada aberta e envolve mais bíceps.'],
      alts: ['puxada-alta', 'remada-baixa']
    },
    {
      id: 'remada-baixa', nome: 'Remada baixa (polia)', grupo: 'Costas', prim: ['dorsais', 'romboides'], sec: ['biceps', 'deltoide_post', 'trapezio'],
      eq: ['remada'], tipo: 'composto', step: 'cabo', stress: ['lombar'], reps: [8, 12], rest: 90,
      exec: {
        corpo: 'Sente com os pés apoiados na plataforma e os joelhos levemente flexionados.',
        maos: 'Pegada neutra no triângulo (ou barra), braços estendidos.',
        coluna: 'Coluna neutra durante todo o movimento: o tronco pode inclinar levemente, mas sem arredondar a lombar.',
        inicio: 'Tronco quase vertical, braços estendidos à frente, leve alongamento nas costas.',
        desc: 'Estenda os braços controlando o retorno, deixando as escápulas se afastarem sem curvar a lombar.',
        sub: 'Puxe a pegada em direção ao abdômen, levando os cotovelos para trás e aproximando as escápulas.',
        resp: 'Expire ao puxar, inspire ao retornar.',
        fim: 'Pause 1 segundo com a pegada no abdômen e o peito "aberto".'
      },
      erros: [['Balançar o tronco para frente e para trás', 'Fixe o tronco; reduza a carga.'], ['Arredondar a lombar no retorno', 'Limite a amplitude de flexão do tronco.'], ['Elevar os ombros às orelhas', 'Mantenha os ombros baixos.']],
      riscos: ['Sobrecarga lombar ao usar impulso ou arredondar a coluna.'],
      dicas: ['Ao terminar, aproxime a pegada da polia flexionando os joelhos antes de soltar.'],
      alts: ['remada-apoiada', 'puxada-alta']
    },
    {
      id: 'remada-apoiada', nome: 'Remada com halteres apoiada no banco inclinado', grupo: 'Costas', prim: ['dorsais', 'romboides'], sec: ['deltoide_post', 'biceps', 'trapezio'],
      eq: ['halteres', 'inclinavel'], tipo: 'composto', step: 'halteres', stress: [], reps: [8, 12], rest: 90,
      exec: {
        corpo: 'Deite de barriga para baixo no banco inclinado (cerca de 30–45°), peito apoiado e queixo além do encosto.',
        maos: 'Um halter em cada mão, braços estendidos para baixo, pegada neutra. Pontas dos pés ou pés apoiados no chão.',
        coluna: 'O apoio do peito elimina a carga na lombar: mantenha o pescoço neutro.',
        inicio: 'Braços estendidos, halteres sob os ombros.',
        desc: 'Desça os halteres controlando até estender os braços.',
        sub: 'Puxe os dois halteres ao mesmo tempo levando os cotovelos para trás e aproximando as escápulas.',
        resp: 'Expire ao puxar, inspire ao descer.',
        fim: 'Pause 1 segundo no alto.'
      },
      erros: [['Tirar o peito do banco para ganhar impulso', 'Reduza a carga.'], ['Encolher os ombros', 'Pense em levar os cotovelos ao quadril.']],
      riscos: ['Baixo risco; desconforto no pescoço se olhar para cima.'],
      dicas: ['Versão bilateral e com apoio, compatível com quem tem sensibilidade lombar.', 'Requer banco inclinável estável.'],
      alts: ['remada-baixa', 'puxada-alta']
    },
    {
      id: 'elevacao-lateral', nome: 'Elevação lateral com halteres', grupo: 'Ombros', prim: ['deltoide_lat'], sec: ['trapezio', 'deltoide_ant'],
      eq: ['halteres'], tipo: 'isolado', step: 'halteres', stress: ['ombro'], reps: [12, 20], rest: 60,
      exec: {
        corpo: 'Em pé, pés na largura do quadril, joelhos levemente flexionados.',
        maos: 'Halteres ao lado do corpo, cotovelos levemente flexionados.',
        coluna: 'Tronco estável, sem balanço; pode inclinar o tronco muito levemente à frente.',
        inicio: 'Braços ao lado do corpo.',
        desc: 'Desça controlando (cerca de 2 segundos) até perto do quadril.',
        sub: 'Eleve os braços para os lados até a altura dos ombros, liderando com os cotovelos.',
        resp: 'Expire ao subir, inspire ao descer.',
        fim: 'Pare na altura dos ombros, sem encolher o trapézio.'
      },
      erros: [['Usar impulso do corpo', 'Reduza a carga; halteres leves são suficientes.'], ['Subir acima dos ombros encolhendo', 'Pare na linha dos ombros.']],
      riscos: ['Irritação no ombro com carga excessiva ou rotação interna exagerada.'],
      dicas: ['Faixas de repetições mais altas costumam funcionar bem neste exercício.', 'Incrementos pequenos: o salto de 1–2 kg já é grande aqui.'],
      alts: ['desenvolvimento-halteres', 'face-pull']
    },
    {
      id: 'desenvolvimento-halteres', nome: 'Desenvolvimento com halteres (sentado)', grupo: 'Ombros', prim: ['deltoide_ant'], sec: ['deltoide_lat', 'triceps'],
      eq: ['halteres', 'banco'], tipo: 'composto', step: 'halteres', stress: ['ombro', 'lombar'], reps: [8, 12], rest: 90,
      exec: {
        corpo: 'Sente com as costas apoiadas (encosto vertical ou quase vertical, se houver).',
        maos: 'Halteres na altura das orelhas, cotovelos levemente à frente do corpo, antebraços verticais. Pés firmes no chão.',
        coluna: 'Lombar apoiada sem arquear excessivamente; abdômen firme.',
        inicio: 'Halteres na altura dos ombros/orelhas.',
        desc: 'Desça controlando até a altura das orelhas.',
        sub: 'Empurre para cima até quase estender os cotovelos, aproximando levemente os halteres.',
        resp: 'Expire ao empurrar, inspire ao descer.',
        fim: 'Estenda os braços sem travar com impacto.'
      },
      erros: [['Arquear a lombar para empurrar', 'Use encosto e reduza a carga.'], ['Descer muito abaixo das orelhas com dor', 'Limite a amplitude.']],
      riscos: ['Desconforto no ombro em quem tem limitação para elevar os braços acima da cabeça.', 'Compressão lombar com hiperextensão.'],
      dicas: ['Se houver desconforto no ombro, prefira elevação lateral e supino.', 'Banco sem encosto: mantenha o abdômen firme e use cargas moderadas.'],
      alts: ['elevacao-lateral', 'supino-inclinado-halteres']
    },
    {
      id: 'face-pull', nome: 'Face pull no crossover', grupo: 'Ombros', prim: ['deltoide_post'], sec: ['trapezio', 'romboides'],
      eq: ['crossover'], tipo: 'isolado', step: 'cabo', stress: [], reps: [12, 15], rest: 60,
      exec: {
        corpo: 'Polia na altura do rosto ou um pouco acima, com corda. Fique de frente, um passo atrás.',
        maos: 'Segure a corda com as palmas voltadas uma para a outra (ou para baixo). Pés na largura do quadril.',
        coluna: 'Tronco estável, sem inclinar para trás.',
        inicio: 'Braços estendidos à frente, na altura dos ombros.',
        desc: 'Estenda os braços controlando o retorno.',
        sub: 'Puxe a corda em direção ao rosto separando as mãos, com os cotovelos altos e abertos para os lados.',
        resp: 'Expire ao puxar, inspire ao retornar.',
        fim: 'Termine com as mãos ao lado das orelhas e as escápulas aproximadas.'
      },
      erros: [['Cotovelos baixos (vira uma remada)', 'Mantenha os cotovelos na altura dos ombros.'], ['Inclinar o tronco para trás', 'Reduza a carga.']],
      riscos: ['Baixo risco com cargas moderadas.'],
      dicas: ['Bom complemento para equilíbrio entre musculatura anterior e posterior do ombro.'],
      alts: ['remada-apoiada', 'elevacao-lateral']
    },
    {
      id: 'rosca-barra', nome: 'Rosca direta com barra', grupo: 'Bíceps', prim: ['biceps'], sec: ['antebraco'],
      eq: ['barra', 'anilhas'], tipo: 'isolado', step: 'barra', stress: ['cotovelo', 'punho'], reps: [8, 12], rest: 75,
      exec: {
        corpo: 'Em pé, pés na largura do quadril, joelhos levemente flexionados.',
        maos: 'Pegada supinada na largura dos ombros, braços estendidos à frente das coxas.',
        coluna: 'Tronco estável, abdômen firme, sem jogar o corpo para trás.',
        inicio: 'Barra apoiada à frente das coxas, cotovelos junto ao tronco.',
        desc: 'Desça controlando até estender os cotovelos.',
        sub: 'Flexione os cotovelos levando a barra em direção aos ombros, sem mover os cotovelos para frente.',
        resp: 'Expire ao subir, inspire ao descer.',
        fim: 'Contraia brevemente no alto e inicie a descida controlada.'
      },
      erros: [['Balançar o tronco', 'Reduza a carga.'], ['Cotovelos avançando', 'Fixe os cotovelos ao lado do corpo.']],
      riscos: ['Desconforto em punhos com barra reta — a barra W, se houver, ou halteres podem ser mais confortáveis.', 'Sobrecarga lombar com balanço.'],
      dicas: ['Uma barra reta leve pode já pesar bastante: comece com pouca carga.'],
      alts: ['rosca-halteres', 'rosca-crossover', 'rosca-martelo']
    },
    {
      id: 'rosca-halteres', nome: 'Rosca simultânea com halteres', grupo: 'Bíceps', prim: ['biceps'], sec: ['antebraco'],
      eq: ['halteres'], tipo: 'isolado', step: 'halteres', stress: ['cotovelo'], reps: [8, 12], rest: 75,
      exec: {
        corpo: 'Em pé ou sentado, tronco estável.',
        maos: 'Um halter em cada mão, palmas voltadas para frente (ou girando de neutra para frente durante a subida).',
        coluna: 'Coluna neutra, sem balanço.',
        inicio: 'Braços estendidos ao lado do corpo.',
        desc: 'Desça os dois halteres juntos, controlando.',
        sub: 'Flexione os dois cotovelos ao mesmo tempo, mantendo-os junto ao tronco.',
        resp: 'Expire ao subir, inspire ao descer.',
        fim: 'Pause brevemente no alto.'
      },
      erros: [['Movimentar os ombros', 'Apenas os cotovelos se movem.'], ['Descer rápido demais', 'Controle a descida em cerca de 2 segundos.']],
      riscos: ['Baixo risco com técnica adequada.'],
      dicas: ['Versão bilateral da rosca alternada, em linha com a sua preferência por exercícios bilaterais.'],
      alts: ['rosca-barra', 'rosca-crossover', 'rosca-martelo']
    },
    {
      id: 'rosca-martelo', nome: 'Rosca martelo com halteres', grupo: 'Bíceps', prim: ['biceps', 'antebraco'], sec: [],
      eq: ['halteres'], tipo: 'isolado', step: 'halteres', stress: ['cotovelo'], reps: [10, 15], rest: 60,
      exec: {
        corpo: 'Em pé, pés na largura do quadril.',
        maos: 'Pegada neutra (palmas voltadas uma para a outra), halteres ao lado do corpo.',
        coluna: 'Tronco estável.',
        inicio: 'Braços estendidos ao lado do corpo.',
        desc: 'Desça controlando.',
        sub: 'Flexione os cotovelos mantendo a pegada neutra.',
        resp: 'Expire ao subir, inspire ao descer.',
        fim: 'Pause brevemente no alto.'
      },
      erros: [['Balançar o tronco', 'Reduza a carga.']],
      riscos: ['Baixo risco; costuma ser confortável para quem sente o punho na rosca supinada.'],
      dicas: ['Trabalha também o braquiorradial (antebraço).'],
      alts: ['rosca-halteres', 'rosca-crossover']
    },
    {
      id: 'rosca-crossover', nome: 'Rosca no crossover (polia baixa)', grupo: 'Bíceps', prim: ['biceps'], sec: ['antebraco'],
      eq: ['crossover'], tipo: 'isolado', step: 'cabo', stress: ['cotovelo'], reps: [10, 15], rest: 60,
      exec: {
        corpo: 'De frente para a polia baixa com barra curta, um passo atrás.',
        maos: 'Pegada supinada na largura dos ombros.',
        coluna: 'Tronco estável, abdômen firme.',
        inicio: 'Braços estendidos, leve tensão no cabo.',
        desc: 'Desça controlando, mantendo a tensão do cabo.',
        sub: 'Flexione os cotovelos sem afastá-los do tronco.',
        resp: 'Expire ao subir, inspire ao descer.',
        fim: 'Pause no alto.'
      },
      erros: [['Inclinar o tronco para trás', 'Dê um passo à frente e reduza a carga.']],
      riscos: ['Baixo risco.'],
      dicas: ['O cabo mantém tensão constante ao longo da amplitude.'],
      alts: ['rosca-halteres', 'rosca-barra']
    },
    {
      id: 'triceps-polia', nome: 'Tríceps na polia', grupo: 'Tríceps', prim: ['triceps'], sec: [],
      eq: ['crossover'], tipo: 'isolado', step: 'cabo', stress: ['cotovelo'], reps: [10, 15], rest: 60,
      exec: {
        corpo: 'De frente para a polia alta, tronco levemente inclinado à frente.',
        maos: 'Barra ou corda, cotovelos junto ao tronco. Pés na largura do quadril.',
        coluna: 'Coluna neutra.',
        inicio: 'Cotovelos flexionados a cerca de 90°, mãos na altura do peito.',
        desc: 'Deixe as mãos subirem controlando até cerca de 90° de flexão.',
        sub: 'Estenda os cotovelos empurrando para baixo, sem mover os ombros.',
        resp: 'Expire ao estender, inspire ao retornar.',
        fim: 'Estenda totalmente e contraia brevemente.'
      },
      erros: [['Cotovelos se afastando do corpo', 'Fixe os cotovelos.'], ['Usar o peso do corpo', 'Reduza a carga.']],
      riscos: ['Desconforto no cotovelo com cargas muito altas.'],
      dicas: ['A corda permite separar as mãos no final e costuma ser mais confortável.'],
      alts: ['triceps-frances', 'triceps-testa']
    },
    {
      id: 'triceps-frances', nome: 'Tríceps francês com halter (sentado)', grupo: 'Tríceps', prim: ['triceps'], sec: [],
      eq: ['halteres', 'banco'], tipo: 'isolado', step: 'halteres', stress: ['cotovelo', 'ombro'], reps: [10, 15], rest: 60,
      exec: {
        corpo: 'Sente no banco com as costas eretas.',
        maos: 'Segure um halter com as duas mãos pela anilha superior, acima da cabeça. Pés firmes no chão.',
        coluna: 'Abdômen firme para não arquear a lombar.',
        inicio: 'Braços estendidos acima da cabeça.',
        desc: 'Flexione os cotovelos levando o halter atrás da cabeça, cotovelos apontando para cima.',
        sub: 'Estenda os cotovelos até o alto.',
        resp: 'Inspire na descida, expire ao estender.',
        fim: 'Braços estendidos sem travar com impacto.'
      },
      erros: [['Cotovelos abrindo muito', 'Mantenha-os próximos à cabeça.'], ['Arquear a lombar', 'Contraia o abdômen; reduza a carga.']],
      riscos: ['Desconforto no ombro em quem tem limitação para elevar os braços.', 'Segure o halter com firmeza: ele passa atrás da cabeça.'],
      dicas: ['O alongamento do tríceps nesta posição é um bom complemento à polia.'],
      alts: ['triceps-testa', 'triceps-polia']
    },
    {
      id: 'triceps-testa', nome: 'Tríceps testa com halteres', grupo: 'Tríceps', prim: ['triceps'], sec: [],
      eq: ['halteres', 'banco'], tipo: 'isolado', step: 'halteres', stress: ['cotovelo'], reps: [10, 15], rest: 60,
      exec: {
        corpo: 'Deite no banco com os pés no chão.',
        maos: 'Halteres com pegada neutra, braços estendidos acima do peito.',
        coluna: 'Coluna apoiada, curvatura natural.',
        inicio: 'Braços verticais ou levemente inclinados para trás.',
        desc: 'Flexione apenas os cotovelos levando os halteres ao lado da cabeça.',
        sub: 'Estenda os cotovelos até a posição inicial.',
        resp: 'Inspire na descida, expire ao estender.',
        fim: 'Braços estendidos com controle.'
      },
      erros: [['Mover os ombros junto', 'Mantenha os braços parados; só o cotovelo se move.']],
      riscos: ['Cuidado com o controle dos halteres próximos ao rosto.'],
      dicas: ['Use carga moderada e descida lenta.'],
      alts: ['triceps-frances', 'triceps-polia']
    },
    {
      id: 'leg-press', nome: 'Leg press', grupo: 'Quadríceps', prim: ['quadriceps', 'gluteos'], sec: ['adutores', 'posteriores'],
      eq: ['legpress'], tipo: 'composto', step: 'maquina', stress: ['joelho', 'lombar'], reps: [8, 12], rest: 120,
      exec: {
        corpo: 'Sente com as costas e o quadril totalmente apoiados no encosto.',
        maos: 'Segure as alças laterais. Pés no meio da plataforma, na largura do quadril, pontas levemente para fora.',
        coluna: 'O quadril não pode descolar do assento na descida — este é o limite da sua amplitude.',
        inicio: 'Destrave a plataforma com as pernas quase estendidas (joelhos sem travar).',
        desc: 'Desça a plataforma controlando, joelhos alinhados com as pontas dos pés, até cerca de 90° de flexão ou até antes de o quadril começar a sair do encosto.',
        sub: 'Empurre a plataforma com o pé inteiro, sem deixar os joelhos caírem para dentro.',
        resp: 'Inspire na descida; expire ao passar do ponto mais difícil da subida.',
        fim: 'Pare com os joelhos levemente flexionados e trave a plataforma ao terminar.'
      },
      erros: [['Quadril saindo do encosto no fundo', 'Reduza a amplitude — protege a lombar.'], ['Joelhos para dentro', 'Empurre os joelhos na direção dos pés.'], ['Travar os joelhos no alto', 'Termine com leve flexão.']],
      riscos: ['Sobrecarga lombar se a pelve "enrolar" no fundo do movimento.', 'Estresse no joelho com travamento brusco em extensão.'],
      dicas: ['Bom substituto do agachamento para quem sente a lombar: a coluna fica apoiada.', 'Aumente a carga em passos pequenos e regulares.'],
      alts: ['leg-press-pes-altos', 'agachamento-parede-bola', 'agachamento-goblet']
    },
    {
      id: 'leg-press-pes-altos', nome: 'Leg press com pés altos', grupo: 'Glúteos', prim: ['gluteos', 'posteriores'], sec: ['quadriceps', 'adutores'],
      eq: ['legpress'], tipo: 'composto', step: 'maquina', stress: ['lombar', 'quadril'], reps: [10, 15], rest: 105,
      exec: {
        corpo: 'Sente com costas e quadril apoiados.',
        maos: 'Segure as alças. Pés na parte alta da plataforma, um pouco mais afastados que o quadril.',
        coluna: 'Mantenha o quadril colado ao assento — com pés altos, a tendência de "enrolar" a pelve é maior.',
        inicio: 'Pernas quase estendidas.',
        desc: 'Desça até onde o quadril permanecer apoiado.',
        sub: 'Empurre com os calcanhares.',
        resp: 'Inspire na descida, expire na subida.',
        fim: 'Joelhos levemente flexionados no alto.'
      },
      erros: [['Descer demais e perder o apoio do quadril', 'Use amplitude menor.']],
      riscos: ['Sobrecarga lombar com amplitude excessiva.'],
      dicas: ['Variação com mais ênfase em glúteos e posteriores que o leg press tradicional.'],
      alts: ['leg-press', 'elevacao-pelvica', 'pull-through']
    },
    {
      id: 'agachamento-parede-bola', nome: 'Agachamento na parede com bola suíça', grupo: 'Quadríceps', prim: ['quadriceps', 'gluteos'], sec: ['adutores'],
      eq: ['bola'], tipo: 'composto', step: 'halteres', stress: ['joelho'], reps: [10, 15], rest: 75,
      exec: {
        corpo: 'Coloque a bola entre a parede e a região lombar/meio das costas. Pés um passo à frente do corpo.',
        maos: 'Mãos à frente ou segurando halteres leves ao lado do corpo. Pés na largura do quadril, pontas levemente para fora.',
        coluna: 'Tronco quase vertical apoiado na bola: a lombar recebe pouca carga.',
        inicio: 'Em pé com a bola apoiada.',
        desc: 'Desça rolando a bola até as coxas ficarem próximas da horizontal (ou até onde for confortável).',
        sub: 'Empurre o chão e suba rolando a bola.',
        resp: 'Inspire na descida, expire na subida.',
        fim: 'Estenda os joelhos sem travar.'
      },
      erros: [['Pés muito próximos à parede', 'Os joelhos não devem ultrapassar muito a ponta dos pés.'], ['Joelhos caindo para dentro', 'Alinhe joelhos com os pés.']],
      riscos: ['Desconforto no joelho com amplitude excessiva.'],
      dicas: ['Alternativa de agachamento com baixa sobrecarga lombar.', 'Progrida com halteres nas mãos.'],
      alts: ['leg-press', 'agachamento-goblet']
    },
    {
      id: 'agachamento-goblet', nome: 'Agachamento goblet com halter', grupo: 'Quadríceps', prim: ['quadriceps', 'gluteos'], sec: ['adutores', 'abdomen'],
      eq: ['halteres'], tipo: 'composto', step: 'halteres', stress: ['lombar', 'joelho'], reps: [8, 12], rest: 90, cautela: 'lombar',
      exec: {
        corpo: 'Em pé, pés um pouco mais afastados que o quadril, pontas levemente para fora.',
        maos: 'Segure um halter na vertical junto ao peito, com as duas mãos.',
        coluna: 'Peito aberto e coluna neutra durante todo o movimento.',
        inicio: 'Em pé, abdômen firme.',
        desc: 'Desça levando o quadril para trás e para baixo, joelhos seguindo a direção dos pés, até onde conseguir manter a coluna neutra.',
        sub: 'Empurre o chão com o pé inteiro e suba.',
        resp: 'Inspire antes de descer, expire na subida.',
        fim: 'Estenda quadril e joelhos.'
      },
      erros: [['Arredondar a lombar no fundo', 'Reduza a profundidade.'], ['Calcanhares saindo do chão', 'Afaste um pouco mais os pés.']],
      riscos: ['Pode provocar desconforto lombar em pessoas sensíveis: só utilize se houver boa tolerância.'],
      dicas: ['Fica desativado por padrão quando há restrição lombar no perfil.'],
      alts: ['agachamento-parede-bola', 'leg-press']
    },
    {
      id: 'terra-romeno-halteres', nome: 'Levantamento terra romeno com halteres', grupo: 'Posteriores', prim: ['posteriores', 'gluteos'], sec: ['lombar', 'antebraco'],
      eq: ['halteres'], tipo: 'composto', step: 'halteres', stress: ['lombar'], reps: [8, 12], rest: 105, cautela: 'lombar',
      exec: {
        corpo: 'Em pé, pés na largura do quadril, joelhos levemente flexionados (e assim permanecem).',
        maos: 'Halteres à frente das coxas, pegada pronada.',
        coluna: 'Coluna neutra do início ao fim — o movimento acontece no quadril, não na lombar.',
        inicio: 'Em pé, ombros para trás, abdômen firme.',
        desc: 'Leve o quadril para trás deslizando os halteres próximos às coxas, até sentir alongamento nos posteriores (geralmente abaixo dos joelhos).',
        sub: 'Empurre o quadril à frente e suba, contraindo os glúteos.',
        resp: 'Inspire antes de descer, expire ao subir.',
        fim: 'Em pé, sem hiperestender a lombar.'
      },
      erros: [['Arredondar as costas', 'Desça somente até onde mantém a coluna neutra.'], ['Afastar os halteres do corpo', 'Deslize-os junto às pernas.'], ['Flexionar demais os joelhos (vira agachamento)', 'Joelhos levemente flexionados e fixos.']],
      riscos: ['Sobrecarga lombar com coluna arredondada ou carga excessiva.'],
      dicas: ['Se sentir a lombar, troque por pull-through no crossover ou flexão de joelhos na bola.', 'Comece leve para aprender o padrão de "dobradiça" do quadril.'],
      alts: ['pull-through', 'flexao-joelhos-bola', 'elevacao-pelvica']
    },
    {
      id: 'pull-through', nome: 'Pull-through no crossover', grupo: 'Glúteos', prim: ['gluteos', 'posteriores'], sec: ['lombar'],
      eq: ['crossover'], tipo: 'composto', step: 'cabo', stress: [], reps: [12, 15], rest: 75,
      exec: {
        corpo: 'De costas para a polia baixa com corda, dê dois passos à frente. Pés um pouco mais afastados que o quadril.',
        maos: 'Segure a corda entre as pernas com as duas mãos.',
        coluna: 'Coluna neutra; a carga puxa o quadril para trás, com baixa compressão na lombar.',
        inicio: 'Quadril para trás, tronco inclinado, braços passando entre as pernas.',
        desc: 'Leve o quadril para trás deixando a corda passar entre as pernas, joelhos levemente flexionados.',
        sub: 'Estenda o quadril empurrando-o à frente até ficar em pé, contraindo os glúteos.',
        resp: 'Expire ao estender, inspire ao voltar.',
        fim: 'Em pé, sem inclinar o tronco para trás.'
      },
      erros: [['Puxar com os braços', 'Os braços apenas seguram; o movimento é do quadril.'], ['Hiperestender a lombar no final', 'Termine com o tronco vertical.']],
      riscos: ['Baixo risco; boa opção de dobradiça de quadril para quem tem sensibilidade lombar.'],
      dicas: ['Comece com carga leve para aprender o padrão.'],
      alts: ['terra-romeno-halteres', 'elevacao-pelvica']
    },
    {
      id: 'flexao-joelhos-bola', nome: 'Flexão de joelhos com bola suíça', grupo: 'Posteriores', prim: ['posteriores'], sec: ['gluteos', 'abdomen'],
      eq: ['bola', 'colchonete'], tipo: 'isolado', step: 'corporal', bw: true, stress: [], reps: [8, 15], rest: 75,
      exec: {
        corpo: 'Deite de barriga para cima no colchonete com os calcanhares sobre a bola.',
        maos: 'Braços ao lado do corpo, palmas no chão. Calcanhares juntos ou levemente afastados no topo da bola.',
        coluna: 'Eleve o quadril até alinhar ombros, quadril e joelhos; mantenha os glúteos contraídos.',
        inicio: 'Quadril elevado, pernas estendidas.',
        desc: 'Estenda as pernas rolando a bola de volta, sem deixar o quadril cair.',
        sub: 'Flexione os joelhos puxando a bola em direção aos glúteos.',
        resp: 'Expire ao puxar, inspire ao estender.',
        fim: 'Pause com joelhos flexionados e quadril alto.'
      },
      erros: [['Quadril caindo durante o movimento', 'Contraia os glúteos; reduza as repetições.'], ['Movimento rápido e descontrolado', 'Faça a volta em 2–3 segundos.']],
      riscos: ['Possíveis cãibras nos posteriores — pare e alongue levemente se ocorrer.'],
      dicas: ['Para progredir: aumente repetições, faça a volta mais lenta ou experimente com apoio de uma perna só (opcional).'],
      alts: ['terra-romeno-halteres', 'pull-through']
    },
    {
      id: 'elevacao-pelvica', nome: 'Elevação pélvica com barra', grupo: 'Glúteos', prim: ['gluteos'], sec: ['posteriores', 'quadriceps'],
      eq: ['barra', 'banco', 'anilhas'], tipo: 'composto', step: 'barra', stress: ['quadril'], reps: [8, 12], rest: 90,
      exec: {
        corpo: 'Apoie a parte superior das costas (abaixo das escápulas) na lateral do banco.',
        maos: 'Barra sobre o quadril (use uma proteção acolchoada ou toalha); mãos segurando a barra. Pés na largura do quadril, joelhos a cerca de 90° no alto.',
        coluna: 'Queixo levemente recolhido, costelas "para baixo"; evite arquear a lombar no topo.',
        inicio: 'Quadril próximo ao chão.',
        desc: 'Desça o quadril controlando.',
        sub: 'Empurre pelos calcanhares e eleve o quadril até o tronco ficar paralelo ao chão.',
        resp: 'Expire ao subir, inspire ao descer.',
        fim: 'Contraia os glúteos 1 segundo no alto.'
      },
      erros: [['Hiperestender a lombar no topo', 'Termine com costelas baixas e pelve levemente "encaixada".'], ['Pés longe demais', 'Ajuste para joelhos a 90° no alto.']],
      riscos: ['Desconforto no osso do quadril sem proteção na barra.', 'Banco deslizando: encoste-o na parede.'],
      dicas: ['Excelente para glúteos com baixa carga axial na coluna.', 'Sem barra, use um halter sobre o quadril.'],
      alts: ['ponte-gluteos', 'pull-through', 'leg-press-pes-altos']
    },
    {
      id: 'ponte-gluteos', nome: 'Ponte de glúteos', grupo: 'Glúteos', prim: ['gluteos'], sec: ['posteriores'],
      eq: ['colchonete'], tipo: 'isolado', step: 'halteres', stress: [], reps: [12, 20], rest: 60,
      exec: {
        corpo: 'Deite de barriga para cima, joelhos flexionados.',
        maos: 'Braços ao lado do corpo (ou um halter sobre o quadril). Pés na largura do quadril, perto dos glúteos.',
        coluna: 'Coluna neutra; não arqueie a lombar no alto.',
        inicio: 'Quadril no chão.',
        desc: 'Desça controlando.',
        sub: 'Eleve o quadril empurrando os calcanhares até alinhar joelhos, quadril e ombros.',
        resp: 'Expire ao subir.',
        fim: 'Contraia os glúteos no alto por 1–2 segundos.'
      },
      erros: [['Empurrar com a lombar', 'Pense em "empurrar o chão com os calcanhares".']],
      riscos: ['Baixo risco.'],
      dicas: ['Boa opção de aquecimento e de progressão inicial para a elevação pélvica.'],
      alts: ['elevacao-pelvica', 'pull-through']
    },
    {
      id: 'panturrilha-em-pe', nome: 'Elevação de panturrilhas em pé', grupo: 'Panturrilhas', prim: ['panturrilhas'], sec: [],
      eq: ['halteres', 'anilhas'], tipo: 'isolado', step: 'halteres', stress: [], reps: [10, 20], rest: 60,
      exec: {
        corpo: 'Em pé, com a ponta dos pés sobre uma anilha grande e estável (ou degrau) e os calcanhares para fora.',
        maos: 'Halteres ao lado do corpo, ou uma das mãos apoiada na parede para equilíbrio. Pés na largura do quadril.',
        coluna: 'Corpo alinhado, joelhos estendidos sem travar.',
        inicio: 'Calcanhares abaixo da linha da ponta dos pés (alongado).',
        desc: 'Desça os calcanhares lentamente até sentir alongamento.',
        sub: 'Suba na ponta dos pés o máximo possível.',
        resp: 'Respire de forma contínua.',
        fim: 'Pause 1 segundo no alto e 1 segundo embaixo.'
      },
      erros: [['Movimento curto e rápido ("quicando")', 'Use amplitude completa e pausas.']],
      riscos: ['Escorregar da anilha — use superfície estável e apoio na parede.'],
      dicas: ['Panturrilhas respondem bem a amplitude completa e pausas no alongamento.'],
      alts: ['panturrilha-leg-press']
    },
    {
      id: 'panturrilha-leg-press', nome: 'Panturrilha no leg press', grupo: 'Panturrilhas', prim: ['panturrilhas'], sec: [],
      eq: ['legpress'], tipo: 'isolado', step: 'maquina', stress: [], reps: [10, 15], rest: 60,
      exec: {
        corpo: 'Sente no leg press com costas apoiadas e pernas quase estendidas.',
        maos: 'Segure as alças. Apenas a parte da frente dos pés (planta) na borda inferior da plataforma.',
        coluna: 'Coluna apoiada; os joelhos não se movem.',
        inicio: 'Calcanhares "caídos", panturrilha alongada.',
        desc: 'Deixe a plataforma voltar devagar até alongar.',
        sub: 'Empurre com a ponta dos pés estendendo os tornozelos.',
        resp: 'Respire de forma contínua.',
        fim: 'Pause no alto e no alongamento.'
      },
      erros: [['Flexionar os joelhos', 'Mantenha os joelhos fixos.']],
      riscos: ['Os pés podem escorregar da plataforma — mantenha a trava de segurança acessível e use carga controlada.'],
      dicas: ['Faça logo após o leg press para economizar tempo de transição.'],
      alts: ['panturrilha-em-pe']
    },
    {
      id: 'prancha', nome: 'Prancha', grupo: 'Core', prim: ['abdomen'], sec: ['obliquos', 'deltoide_ant'],
      eq: ['colchonete'], tipo: 'isolado', step: 'corporal', bw: true, hold: true, stress: ['ombro'], reps: [30, 60], rest: 45,
      exec: {
        corpo: 'Apoie antebraços e pontas dos pés no colchonete.',
        maos: 'Cotovelos sob os ombros. Pés na largura do quadril.',
        coluna: 'Linha reta da cabeça aos calcanhares: contraia abdômen e glúteos.',
        inicio: 'Assuma a posição alinhada.',
        desc: 'Exercício isométrico: não há descida.',
        sub: 'Mantenha a posição pelo tempo indicado.',
        resp: 'Respire normalmente, sem prender o ar.',
        fim: 'Apoie os joelhos no chão para sair da posição.'
      },
      erros: [['Quadril caindo', 'Contraia glúteos; reduza o tempo.'], ['Quadril muito alto', 'Alinhe ombros, quadril e calcanhares.']],
      riscos: ['Desconforto lombar com quadril caído.'],
      dicas: ['Qualidade > tempo: encerre quando perder o alinhamento.'],
      alts: ['dead-bug', 'pallof-press']
    },
    {
      id: 'dead-bug', nome: 'Dead bug', grupo: 'Core', prim: ['abdomen'], sec: ['obliquos'],
      eq: ['colchonete'], tipo: 'isolado', step: 'corporal', bw: true, stress: [], reps: [6, 10], rest: 45, porLado: true,
      exec: {
        corpo: 'Deite de barriga para cima no colchonete.',
        maos: 'Braços estendidos para o teto. Quadril e joelhos a 90° ("mesa").',
        coluna: 'Lombar em contato suave com o colchonete durante todo o movimento.',
        inicio: 'Braços para cima e pernas em "mesa".',
        desc: 'Estenda devagar um braço para trás e a perna oposta à frente, sem a lombar sair do chão.',
        sub: 'Retorne à posição inicial e troque de lado.',
        resp: 'Expire ao estender braço e perna.',
        fim: 'Alterne os lados; cada lado conta 1 repetição.'
      },
      erros: [['Lombar descolando do chão', 'Reduza a amplitude de braço e perna.'], ['Movimento rápido', 'Faça 2–3 segundos por extensão.']],
      riscos: ['Baixo risco; bom para quem tem sensibilidade lombar.'],
      dicas: ['Exercício de estabilização — o objetivo é controle, não cansaço máximo.'],
      alts: ['prancha', 'pallof-press']
    },
    {
      id: 'pallof-press', nome: 'Pallof press no crossover', grupo: 'Core', prim: ['obliquos', 'abdomen'], sec: [],
      eq: ['crossover'], tipo: 'isolado', step: 'cabo', stress: [], reps: [8, 12], rest: 45, porLado: true,
      exec: {
        corpo: 'Fique de lado para a polia ajustada na altura do peito, a um passo de distância.',
        maos: 'Segure a alça com as duas mãos junto ao peito. Pés um pouco mais afastados que o quadril.',
        coluna: 'Tronco reto, sem girar em direção à polia.',
        inicio: 'Mãos no peito, cabo tensionado.',
        desc: 'Traga as mãos de volta ao peito controlando.',
        sub: 'Empurre as mãos à frente até estender os braços, resistindo à rotação.',
        resp: 'Expire ao empurrar.',
        fim: 'Segure 2 segundos com braços estendidos; faça o mesmo número para o outro lado.'
      },
      erros: [['Deixar o tronco girar', 'Reduza a carga ou aproxime-se da polia.']],
      riscos: ['Baixo risco.'],
      dicas: ['Treina o core a resistir à rotação, útil para a proteção da coluna no dia a dia.'],
      alts: ['dead-bug', 'prancha']
    },
    {
      id: 'bicicleta', nome: 'Bicicleta ergométrica', grupo: 'Cardio', prim: ['quadriceps'], sec: ['gluteos', 'posteriores', 'panturrilhas'],
      eq: ['bike'], tipo: 'cardio', step: 'corporal', bw: true, cardio: true, stress: [], reps: [10, 30], rest: 0,
      exec: {
        corpo: 'Ajuste o banco: com o pedal embaixo, o joelho fica levemente flexionado (cerca de 25–35°).',
        maos: 'Mãos relaxadas no guidão. Ponta dos pés/planta sobre o centro do pedal.',
        coluna: 'Tronco levemente inclinado, sem curvar excessivamente.',
        inicio: 'Comece com resistência leve por 2–3 minutos.',
        desc: 'Mantenha cadência estável (por exemplo, 70–90 rpm).',
        sub: 'Ajuste a resistência à intensidade-alvo.',
        resp: 'Moderada: você consegue conversar, mas não cantar. Vigorosa: só frases curtas.',
        fim: 'Reduza a resistência nos últimos 2 minutos para desaquecer.'
      },
      erros: [['Banco baixo demais', 'Joelho muito dobrado sobrecarrega a articulação.'], ['Quadril balançando', 'Banco alto demais — abaixe um pouco.']],
      riscos: ['Tontura ou dor no peito são motivos para parar imediatamente.'],
      dicas: ['Use no aquecimento (3–5 min leve) e como sessões de condicionamento aeróbico.'],
      alts: []
    }
  ];
  window.EXS = X;
  window.EXMAP = Object.fromEntries(X.map(e => [e.id, e]));
})();
