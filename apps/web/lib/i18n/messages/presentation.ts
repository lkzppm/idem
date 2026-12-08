import { defineMessages } from "../locale";

/** A cell of the state-of-the-art matrix: the glyph, and a few words from the source. */
export type Cell = readonly ["yes" | "part" | "no" | "na", string];

/**
 * The presentation (`/presentation`): a short deck on the core idea, for a supervisor. Slide text
 * cites the bibliography as `[KEY]` (rendered as links to the docs' references) and protocol rules
 * as `[P-x.y]`; `code` is set in mono and **words** in bold. Figures cited from the literature
 * are the ones spec 00 states, with the same sources; no result of this project is typed here (the
 * results slide reads `lib/results/data.json`).
 */
export const presentation = defineMessages(
  {
    meta: {
      title: "Presentation",
      description:
        "The core idea of IDEM in a few slides: what it proposes, the gap in the state of the art it addresses, how it works and how it is evaluated.",
    },
    deck: {
      label: "Slides",
      prev: "Previous slide",
      next: "Next slide",
      enterFull: "Full screen (F)",
      exitFull: "Leave full screen (F)",
      progress: "Slides",
      goTo: (n: number, title: string) => `Slide ${n}: ${title}`,
      counter: (n: number, total: number) => `${n} / ${total}`,
      sources: "Sources",
      hint: "← → to move, F for full screen",
    },
    scene: {
      plainTitle: "Plain MCP: four agents ask the same question and the server runs the tool once per call.",
      idemTitle:
        "IDEM: the edge sends one Interest upstream, hands the signed Data to every waiting agent and answers a late ask from its Content Store.",
      edge: "edge",
      producer: "producer",
      server: "MCP server",
    },
    title: {
      kicker: "Research proposal · UFRJ/Poli",
      title: "IDEM: tool calls as named data",
      lead: "Interest-Driven Exchange for Models: a content-centric layer for the Model Context Protocol.",
      thesis:
        "If the question is the same, the answer is the same, and it does not need to cross the network again.",
      byline: "Lucas Pacheco · EEL878 Computer Networks I · 2026/2",
    },
    context: {
      kicker: "Context",
      title: "Agents reach their tools through MCP, one message per call",
      points: [
        "LLM agents use external tools (fetch a page, read a PDF, query an API) through the **Model Context Protocol** (MCP).",
        "Since the 2026-07-28 revision MCP is stateless: every request stands alone and the protocol behaves like an ordinary HTTP API [MCP-CHANGELOG].",
        "The communication model is still **a message from one address to another**: every call travels to the server, and the tool runs again.",
      ],
      caption: "Plain MCP, four agents, one question: the server runs the tool once per call.",
    },
    gaps: {
      kicker: "The gap in MCP",
      title: "Three things MCP does not do for a tool call",
      items: [
        {
          title: "Not cacheable by the protocol",
          body: "MCP caching covers discovery, the lists and `resources/read`; `tools/call` is excluded [MCP-CACHE]. The proposal behind it gives no reason [MCP-SEP-2549], and the roadmap wants to extend it to tool calls [MCP-ROADMAP].",
        },
        {
          title: "No integrity, no proof of origin",
          body: '`cacheScope` is a label: servers must not rely on it for access control [MCP-CACHE], "a label, not a lock" [MCP-PY-CACHE]. A copy served by an intermediary cannot be checked by its receiver.',
        },
        {
          title: "Repetition that one agent's cache cannot see",
          body: "Subagents of one task repeat each other's calls [ARCTICSWARM], and production traces show the same queries returning across sessions [AGENTSYSBENCH].",
        },
      ],
    },
    evidence: {
      kicker: "Evidence",
      title: "The repetition has been measured",
      swarmHead: "Inside one task: a research swarm",
      swarmSetup: "GPT-5 swarm, 120 BrowseComp questions; key = normalized URL and page range [ARCTICSWARM]",
      repeated: "repeated a key asked earlier in the same question",
      cross: "of which another subagent had asked first",
      tools: { fetch: "web_fetch", pdf: "pdf_read", search: "web_search" },
      searchNote: "Free-text searches did not converge.",
      tracesHead: "Across sessions: 24 h of production traces",
      tracesSetup: "An agentic-search application, 373,678 search calls [AGENTSYSBENCH]",
      distinct: "of the distinct queries recur",
      calls: "of the search calls are those recurrences",
      ttl: "removed by an exact-match cache with a 10-minute TTL, of the redundant calls",
      limit:
        "Neither study measures identical calls **in flight at the same moment**, which is what aggregation in a PIT absorbs.",
    },
    thesis: {
      kicker: "Thesis",
      title: "Apply Named Data Networking to tool calls",
      lead: "In NDN the consumer asks for named data; every Data is signed and binds its name to its content, so any node may serve it; identical requests merge along the path [CCN-2009][NDN-2014].",
      map: [
        {
          from: "Read-only call",
          to: "Name",
          body: "producer + tool + schema version + digest of the canonical arguments",
        },
        { from: "Result", to: "Signed Data", body: "signed by the producer, with a freshness and a scope" },
        { from: "Gateway", to: "Forwarder", body: "PIT (aggregation), CS (cache), FIB (routes by producer)" },
      ],
      caption: "Same four agents over IDEM: one Interest upstream, one run of the tool.",
    },
    names: {
      kicker: "Mechanism · names",
      title: "A call becomes a name that every node computes the same way",
      points: [
        "Arguments are written by a model, so one request arrives in several spellings.",
        "The producer declares a normalization per field (here `url:sortQuery`), then JCS [RFC8785] and SHA-256 give the digest.",
        "Every forwarder recomputes the digest and drops an Interest whose name does not match its arguments [P-4.3].",
      ],
      agentA: "Agent A writes",
      agentB: "Agent B writes",
      canonical: "canonical arguments (JCS)",
      digest: "args-digest = b64u(SHA-256(JCS))",
      name: "the name",
      same: "same name",
      parts: { producer: "producer", tool: "tool", schema: "schema digest", args: "args digest" },
      computed: "Computed in this page by @idem/core.",
      computing: "computing…",
    },
    trust: {
      kicker: "Mechanism · trust",
      title: "The producer signs the answer and says what may be cached",
      points: [
        "A Data is the name, the content and `{producedAt, freshnessMs, scope, policyVersion}`, signed with Ed25519 [P-5.2].",
        "A **signed manifest** lists the cacheable tools, their TTL and scope. `readOnlyHint` is never enough: MCP says to treat annotations as untrusted [MCP-TOOLS].",
        "The consumer verifies every Data, whatever path it took; on failure it retries as a plain call [P-5.5].",
        "A `private` result goes only to a CS partitioned by authorization context [P-8.3].",
      ],
      figTitle:
        "A signed Data crosses an untrusted cache twice: intact, it is accepted; altered on the way, it is rejected and the consumer makes a plain call.",
      producer: "producer",
      cache: "untrusted cache",
      consumer: "consumer",
      ok: "signature valid",
      bad: "BAD_SIGNATURE",
      plain: "plain call",
    },
    forwarder: {
      kicker: "Mechanism · forwarder",
      title: "Every forwarder runs the same pipeline",
      lead: "Content Store first, then the PIT, then the FIB, as in NDN [NDN-2014]. A Data is verified before it enters the CS [P-7.1].",
    },
    stack: {
      kicker: "Where it sits",
      title: "One protocol, two bindings",
      rows: [
        {
          name: "HTTP overlay",
          layer: "application layer, where HTTP caches and CDNs sit [KUROSE]",
          body: "MCP / IDEM → HTTP → TLS → TCP/QUIC → IP. The edge is a plain MCP endpoint, so existing agents need no change.",
        },
        {
          name: "Native NDN",
          layer: "names carried by NDN, which replaces IP at the network layer",
          body: "Same names and the same signed Data over NDNts [NDNTS] and real NFD forwarders.",
        },
      ],
      note: '"Transport" here means an MCP transport, never OSI layer 4: TCP and QUIC still do that work.',
    },
    sota: {
      kicker: "State of the art",
      title: "Every piece exists. No work puts them together for tool calls",
      cols: [
        "Shared cache, served on the path",
        "Identical calls merged in flight",
        "Receiver verifies without trusting the cache",
        "Producer authorizes caching, signed",
      ],
      work: "Work",
      rows: [
        {
          work: "MCP caching [MCP-CACHE]",
          cells: [
            ["part", "lists and resources; not tools/call"],
            ["na", "not stated"],
            ["no", ""],
            ["part", "an unsigned hint"],
          ],
        },
        {
          work: "NDN [NDN-2014]",
          cells: [
            ["yes", "any Data"],
            ["yes", "PIT"],
            ["yes", ""],
            ["no", "any router caches"],
          ],
        },
        {
          work: "RICE [RICE]",
          cells: [
            ["yes", "transparent calls"],
            ["yes", "transparent calls"],
            ["part", "left to future work"],
            ["no", "the caller decides"],
          ],
        },
        {
          work: "ToolCaching [TOOLCACHING]",
          cells: [
            ["no", "one application"],
            ["na", "not stated"],
            ["no", ""],
            ["no", "labels from the model"],
          ],
        },
        {
          work: "TwinHash [TWINHASH]",
          cells: [
            ["no", "one node"],
            ["yes", "admitted tools"],
            ["no", ""],
            ["no", "the cache profiles"],
          ],
        },
        {
          work: "mcp-proxy [MCP-PROXY]",
          cells: [
            ["part", "one proxy"],
            ["yes", "opt-in"],
            ["no", ""],
            ["no", "the operator"],
          ],
        },
        {
          work: "Signed HTTP Exchanges [SXG]",
          cells: [
            ["yes", "web pages"],
            ["na", "not stated"],
            ["yes", ""],
            ["yes", "the publisher signs"],
          ],
        },
        {
          work: "Codexproof [CODEXPROOF]",
          cells: [
            ["no", "no request-keyed cache"],
            ["no", ""],
            ["yes", ""],
            ["no", "no declaration"],
          ],
        },
        {
          work: "IDEM",
          cells: [
            ["yes", "public; private per context"],
            ["yes", "PIT"],
            ["yes", ""],
            ["yes", "signed manifest"],
          ],
        },
      ] as { work: string; cells: Cell[] }[],
      legend: { yes: "yes", part: "in part", no: "no", na: "not stated" },
      note: "A cell holds what the source says. The full table, with more works, is on the Related work page.",
    },
    claim: {
      kicker: "Contribution",
      title: "The claim is the combination, and its measurement",
      items: [
        "**A name derived from the request**: a routable name with the producer and schema version, under canonicalization rules the producer declares [RICE][TWINHASH].",
        "**Caching authorized by the producer**, in a signed manifest, not by an annotation, a model or a gateway operator [TOOLCACHING].",
        "**A result an untrusted cache may serve**: signed Data with a validity window and a signed scope [SXG].",
        "**PIT, CS and FIB over several hops, in two bindings**: an MCP-compatible HTTP overlay and native NDN.",
        "**An evaluation against what is deployed**: direct MCP, a cache per agent, a shared unsigned gateway cache, and an adversarial suite.",
      ],
      notTitle: "What it does not claim",
      not: "It is not the first cache of tool results, nor the first to merge calls or to sign MCP messages [MCPS]. The signature proves **origin**, not truth: a wrong answer signed by its producer is served until its lifetime ends.",
    },
    scope: {
      kicker: "Scope",
      title: "A general mechanism, a specific application",
      quote:
        "The mechanism (a name derived from the request, a result signed by its producer, PIT/CS/FIB) applies to any read-only remote call; this work instantiates and evaluates it for the tool calls of LLM agents over MCP, where it fills gaps the protocol leaves open.",
      whyTitle: "Why tool calls",
      why: [
        "Arguments are written by a model, so canonicalization has to be part of the protocol.",
        "On the web a GET already has HTTP caching and signed exchanges [RFC9111][SXG]; `tools/call` has no cache in MCP at all.",
        "The repetition was measured in agent swarms.",
      ],
      notTitle: "Not agent-to-agent communication",
      not: "Agents never talk to each other through IDEM. Discovery, delegation and authorization of agents are out of scope: that is the agenda of the IETF working group [AGENTPROTO-WG] and of the NDN panel on agents [NDNCOMM-PANEL].",
      fig: {
        title:
          "Read-only remote calls contain MCP tool calls, where IDEM is evaluated; agent-to-agent communication is outside.",
        outer: "read-only remote calls",
        outerItems: ["query APIs", "pure functions", "lookups"],
        inner: "MCP tools/call · this work",
        innerItems: ["fetch_page", "pdf_read", "search"],
        out: "agent ↔ agent",
        outItems: ["discovery", "delegation"],
        outNote: "out of scope",
      },
    },
    evaluation: {
      kicker: "Evaluation",
      title: "Falsifiable hypotheses, stated before the experiments",
      modesTitle: "Compared against",
      modes: [
        ["B0", "direct MCP, no cache for tools/call"],
        ["B1", "an exact-match cache inside each agent"],
        ["B5", "one shared, unsigned cache at the gateway, as MCP gateways ship it"],
        ["B2", "IDEM: agents → edge (PIT + CS) → producer"],
      ] as [string, string][],
      expTitle: "Experiments",
      exps: [
        ["E1", "crypto and canonicalization microbenchmarks"],
        ["E2", "trace-driven simulation on the real engine, seeded"],
        ["E4", "native NDN on NFD forwarders in Docker, with netem loss"],
        ["E5", "adversarial suite: tampering, forging, replay, private leaks"],
      ] as [string, string][],
      hypTitle: "Hypotheses",
      hyps: [
        ["H1", "fewer calls reach the producer than with B0 and B1"],
        ["H2", "p50 and p95 latency drop; a miss costs little"],
        ["H3", "no tampered Data accepted, no private result leaked"],
        ["H4", "on-path caching helps under loss and over several hops"],
        ["H5", "more than a shared unsigned cache (B5) gives"],
        ["H6", "PIT aggregation grows with code-driven bursts"],
      ] as [string, string][],
      note: "Statuses computed from experiments/results by the rules of spec 05, as on /benchmarks.",
    },
    results: {
      kicker: "Results so far",
      title: "What the committed runs show",
      note: "Read from the committed run folders, like every number on /benchmarks, where each one has its seeds and run id.",
      link: "Open the benchmarks",
    },
    next: {
      kicker: "Next steps",
      title: "What is still open",
      items: [
        "**E3, real-agent traces.** No public trace with cooperating agents, arguments and timestamps was found. Options: a budgeted real swarm, or DynamicMCPBench as a single-agent stand-in [DYNAMICMCPBENCH].",
        "**E4 with more seeds**, and a retransmission timer based on the RTT for the native consumer.",
        "**Future work**: semantic matching of similar requests, and encrypting `private` results for shared caches.",
        "**Venue**: AgentNet at IEEE ICNP lists provenance and ICN among its topics [AGENTNET-2026]; a paper for SBRC 2027 is an option, not a commitment.",
      ],
      discuss: "For discussion",
      questions: ["Which E3 option is worth its cost?", "Which venue fits the contribution?"],
    },
    refs: {
      kicker: "References",
      title: "Sources cited in these slides",
      note: "ABNT entries from the project bibliography (spec/08-references.md).",
    },
  },
  {
    meta: {
      title: "Apresentação",
      description:
        "A ideia central do IDEM em poucos slides: o que ele propõe, a lacuna do estado da arte que ele ataca, como funciona e como é avaliado.",
    },
    deck: {
      label: "Slides",
      prev: "Slide anterior",
      next: "Próximo slide",
      enterFull: "Tela cheia (F)",
      exitFull: "Sair da tela cheia (F)",
      progress: "Slides",
      goTo: (n: number, title: string) => `Slide ${n}: ${title}`,
      counter: (n: number, total: number) => `${n} / ${total}`,
      sources: "Fontes",
      hint: "← → para navegar, F para tela cheia",
    },
    scene: {
      plainTitle:
        "MCP puro: quatro agentes fazem a mesma pergunta e o servidor roda a ferramenta uma vez por chamada.",
      idemTitle:
        "IDEM: o edge envia um único Interest ao produtor, entrega o Data assinado a todos os agentes que esperam e responde um pedido tardio a partir do seu Content Store.",
      edge: "edge",
      producer: "produtor",
      server: "servidor MCP",
    },
    title: {
      kicker: "Proposta de pesquisa · UFRJ/Poli",
      title: "IDEM: chamadas de ferramenta como dados nomeados",
      lead: "Interest-Driven Exchange for Models: uma camada centrada em conteúdo para o Model Context Protocol.",
      thesis: "Se a pergunta é a mesma, a resposta é a mesma, e ela não precisa atravessar a rede de novo.",
      byline: "Lucas Pacheco · EEL878 Redes de Computadores I · 2026/2",
    },
    context: {
      kicker: "Contexto",
      title: "Agentes acessam suas ferramentas pelo MCP, uma mensagem por chamada",
      points: [
        "Agentes de LLM usam ferramentas externas (buscar uma página, ler um PDF, consultar uma API) pelo **Model Context Protocol** (MCP).",
        "Desde a revisão de 2026-07-28 o MCP é sem estado: cada requisição é autocontida e o protocolo se comporta como uma API HTTP comum [MCP-CHANGELOG].",
        "O modelo de comunicação continua sendo **uma mensagem de um endereço para outro**: toda chamada viaja até o servidor, e a ferramenta roda de novo.",
      ],
      caption: "MCP puro, quatro agentes, uma pergunta: o servidor roda a ferramenta uma vez por chamada.",
    },
    gaps: {
      kicker: "A lacuna no MCP",
      title: "Três coisas que o MCP não faz por uma chamada de ferramenta",
      items: [
        {
          title: "Não é cacheável pelo protocolo",
          body: "O cache do MCP cobre a descoberta, as listagens e `resources/read`; `tools/call` fica de fora [MCP-CACHE]. A proposta que o introduziu não dá motivo [MCP-SEP-2549], e o roadmap quer estendê-lo às chamadas de ferramenta [MCP-ROADMAP].",
        },
        {
          title: "Sem integridade nem prova de origem",
          body: '`cacheScope` é um rótulo: os servidores não devem usá-lo para controle de acesso [MCP-CACHE], "a label, not a lock" [MCP-PY-CACHE]. Uma cópia servida por um intermediário não pode ser verificada por quem a recebe.',
        },
        {
          title: "Repetição que o cache de um agente não enxerga",
          body: "Subagentes de uma mesma tarefa repetem as chamadas uns dos outros [ARCTICSWARM], e traces de produção mostram as mesmas consultas voltando entre sessões [AGENTSYSBENCH].",
        },
      ],
    },
    evidence: {
      kicker: "Evidência",
      title: "A repetição já foi medida",
      swarmHead: "Dentro de uma tarefa: um enxame de pesquisa",
      swarmSetup:
        "Enxame GPT-5, 120 perguntas do BrowseComp; chave = URL normalizada e intervalo de páginas [ARCTICSWARM]",
      repeated: "repetiram uma chave já pedida na mesma pergunta",
      cross: "das quais outro subagente tinha pedido antes",
      tools: { fetch: "web_fetch", pdf: "pdf_read", search: "web_search" },
      searchNote: "As buscas em texto livre não convergiram.",
      tracesHead: "Entre sessões: 24 h de traces de produção",
      tracesSetup: "Uma aplicação de busca agêntica, 373.678 chamadas de busca [AGENTSYSBENCH]",
      distinct: "das consultas distintas se repetem",
      calls: "das chamadas de busca são essas repetições",
      ttl: "removidas por um cache de correspondência exata com TTL de 10 minutos, das chamadas redundantes",
      limit:
        "Nenhum dos dois estudos mede chamadas idênticas **em trânsito no mesmo instante**, que é o que a agregação na PIT absorve.",
    },
    thesis: {
      kicker: "Tese",
      title: "Aplicar Named Data Networking às chamadas de ferramenta",
      lead: "No NDN o consumidor pede dados nomeados; todo Data é assinado e amarra o nome ao conteúdo, então qualquer nó pode servi-lo; requisições idênticas se fundem no caminho [CCN-2009][NDN-2014].",
      map: [
        {
          from: "Chamada somente leitura",
          to: "Nome",
          body: "produtor + ferramenta + versão do schema + digest dos argumentos canônicos",
        },
        { from: "Resultado", to: "Data assinado", body: "assinado pelo produtor, com validade e escopo" },
        { from: "Gateway", to: "Forwarder", body: "PIT (agregação), CS (cache), FIB (rota por produtor)" },
      ],
      caption: "Os mesmos quatro agentes sobre o IDEM: um Interest ao produtor, uma execução da ferramenta.",
    },
    names: {
      kicker: "Mecanismo · nomes",
      title: "A chamada vira um nome que todo nó calcula do mesmo jeito",
      points: [
        "Os argumentos são escritos por um modelo, então uma mesma requisição chega com grafias diferentes.",
        "O produtor declara uma normalização por campo (aqui `url:sortQuery`); depois JCS [RFC8785] e SHA-256 dão o digest.",
        "Todo forwarder recalcula o digest e descarta um Interest cujo nome não corresponde aos argumentos [P-4.3].",
      ],
      agentA: "O agente A escreve",
      agentB: "O agente B escreve",
      canonical: "argumentos canônicos (JCS)",
      digest: "args-digest = b64u(SHA-256(JCS))",
      name: "o nome",
      same: "mesmo nome",
      parts: {
        producer: "produtor",
        tool: "ferramenta",
        schema: "digest do schema",
        args: "digest dos argumentos",
      },
      computed: "Calculado nesta página pelo @idem/core.",
      computing: "calculando…",
    },
    trust: {
      kicker: "Mecanismo · confiança",
      title: "O produtor assina a resposta e diz o que pode ser cacheado",
      points: [
        "Um Data é o nome, o conteúdo e `{producedAt, freshnessMs, scope, policyVersion}`, assinados com Ed25519 [P-5.2].",
        "Um **manifesto assinado** lista as ferramentas cacheáveis, seu TTL e escopo. `readOnlyHint` nunca basta: o MCP manda tratar as anotações como não confiáveis [MCP-TOOLS].",
        "O consumidor verifica todo Data, qualquer que seja o caminho; se falhar, repete como chamada simples [P-5.5].",
        "Um resultado `private` só vai para um CS particionado por contexto de autorização [P-8.3].",
      ],
      figTitle:
        "Um Data assinado atravessa um cache não confiável duas vezes: intacto, é aceito; alterado no caminho, é rejeitado e o consumidor faz uma chamada simples.",
      producer: "produtor",
      cache: "cache não confiável",
      consumer: "consumidor",
      ok: "assinatura válida",
      bad: "BAD_SIGNATURE",
      plain: "chamada simples",
    },
    forwarder: {
      kicker: "Mecanismo · forwarder",
      title: "Todo forwarder roda o mesmo pipeline",
      lead: "Primeiro o Content Store, depois a PIT, depois a FIB, como no NDN [NDN-2014]. Um Data é verificado antes de entrar no CS [P-7.1].",
    },
    stack: {
      kicker: "Onde fica",
      title: "Um protocolo, dois bindings",
      rows: [
        {
          name: "Overlay HTTP",
          layer: "camada de aplicação, onde ficam os caches HTTP e as CDNs [KUROSE]",
          body: "MCP / IDEM → HTTP → TLS → TCP/QUIC → IP. O edge é um endpoint MCP comum, então os agentes existentes não mudam nada.",
        },
        {
          name: "NDN nativo",
          layer: "nomes carregados pelo NDN, que substitui o IP na camada de rede",
          body: "Os mesmos nomes e o mesmo Data assinado sobre o NDNts [NDNTS] e forwarders NFD reais.",
        },
      ],
      note: '"Transporte" aqui quer dizer um transporte do MCP, nunca a camada 4 do OSI: TCP e QUIC continuam fazendo esse trabalho.',
    },
    sota: {
      kicker: "Estado da arte",
      title: "Cada peça existe. Nenhum trabalho as junta para chamadas de ferramenta",
      cols: [
        "Cache compartilhado, servido no caminho",
        "Chamadas idênticas fundidas em trânsito",
        "Receptor verifica sem confiar no cache",
        "Produtor autoriza o cache, assinado",
      ],
      work: "Trabalho",
      rows: [
        {
          work: "Cache do MCP [MCP-CACHE]",
          cells: [
            ["part", "listas e recursos; não tools/call"],
            ["na", "não informado"],
            ["no", ""],
            ["part", "uma dica sem assinatura"],
          ],
        },
        {
          work: "NDN [NDN-2014]",
          cells: [
            ["yes", "qualquer Data"],
            ["yes", "PIT"],
            ["yes", ""],
            ["no", "qualquer roteador cacheia"],
          ],
        },
        {
          work: "RICE [RICE]",
          cells: [
            ["yes", "chamadas transparentes"],
            ["yes", "chamadas transparentes"],
            ["part", "deixado para trabalho futuro"],
            ["no", "quem chama decide"],
          ],
        },
        {
          work: "ToolCaching [TOOLCACHING]",
          cells: [
            ["no", "uma aplicação"],
            ["na", "não informado"],
            ["no", ""],
            ["no", "rótulos do modelo"],
          ],
        },
        {
          work: "TwinHash [TWINHASH]",
          cells: [
            ["no", "um nó"],
            ["yes", "ferramentas admitidas"],
            ["no", ""],
            ["no", "o cache faz o perfil"],
          ],
        },
        {
          work: "mcp-proxy [MCP-PROXY]",
          cells: [
            ["part", "um proxy"],
            ["yes", "opcional"],
            ["no", ""],
            ["no", "o operador"],
          ],
        },
        {
          work: "Signed HTTP Exchanges [SXG]",
          cells: [
            ["yes", "páginas web"],
            ["na", "não informado"],
            ["yes", ""],
            ["yes", "o publicador assina"],
          ],
        },
        {
          work: "Codexproof [CODEXPROOF]",
          cells: [
            ["no", "sem cache por requisição"],
            ["no", ""],
            ["yes", ""],
            ["no", "sem declaração"],
          ],
        },
        {
          work: "IDEM",
          cells: [
            ["yes", "public; private por contexto"],
            ["yes", "PIT"],
            ["yes", ""],
            ["yes", "manifesto assinado"],
          ],
        },
      ] as { work: string; cells: Cell[] }[],
      legend: { yes: "sim", part: "em parte", no: "não", na: "não informado" },
      note: "Cada célula traz o que a fonte diz. A tabela completa, com mais trabalhos, está na página Trabalhos relacionados.",
    },
    claim: {
      kicker: "Contribuição",
      title: "A contribuição é a combinação, e a sua medição",
      items: [
        "**Um nome derivado da requisição**: um nome roteável com o produtor e a versão do schema, sob regras de canonicalização que o produtor declara [RICE][TWINHASH].",
        "**Cache autorizado pelo produtor**, num manifesto assinado, e não por uma anotação, um modelo ou o operador de um gateway [TOOLCACHING].",
        "**Um resultado que um cache não confiável pode servir**: Data assinado com janela de validade e escopo assinados [SXG].",
        "**PIT, CS e FIB em vários saltos, em dois bindings**: um overlay HTTP compatível com MCP e NDN nativo.",
        "**Uma avaliação contra o que está implantado**: MCP direto, um cache por agente, um cache compartilhado sem assinatura no gateway, e uma bateria adversarial.",
      ],
      notTitle: "O que não se afirma",
      not: "Não é o primeiro cache de resultados de ferramenta, nem o primeiro a fundir chamadas ou a assinar mensagens MCP [MCPS]. A assinatura prova a **origem**, não a verdade: uma resposta errada assinada pelo produtor é servida até o fim do seu tempo de vida.",
    },
    scope: {
      kicker: "Escopo",
      title: "Mecanismo geral, aplicação específica",
      quote:
        "O mecanismo (nome derivado da requisição + resultado assinado pelo produtor + PIT/CS/FIB) se aplica a qualquer chamada remota somente leitura; este trabalho o instancia e avalia para chamadas de ferramenta de agentes LLM via MCP, onde ele preenche lacunas que o protocolo atual deixa abertas.",
      whyTitle: "Por que chamadas de ferramenta",
      why: [
        "Os argumentos são escritos por um modelo, então a canonicalização precisa fazer parte do protocolo.",
        "Na web um GET já tem cache HTTP e trocas assinadas [RFC9111][SXG]; `tools/call` não tem cache nenhum no MCP.",
        "A repetição foi medida em enxames de agentes.",
      ],
      notTitle: "Não é comunicação entre agentes",
      not: "Os agentes nunca conversam entre si pelo IDEM. Descoberta, delegação e autorização de agentes ficam fora do escopo: essa é a agenda do grupo de trabalho do IETF [AGENTPROTO-WG] e do painel do NDN sobre agentes [NDNCOMM-PANEL].",
      fig: {
        title:
          "As chamadas remotas somente leitura contêm as chamadas de ferramenta MCP, onde o IDEM é avaliado; a comunicação entre agentes fica de fora.",
        outer: "chamadas remotas somente leitura",
        outerItems: ["APIs de consulta", "funções puras", "buscas"],
        inner: "MCP tools/call · este trabalho",
        innerItems: ["fetch_page", "pdf_read", "search"],
        out: "agente ↔ agente",
        outItems: ["descoberta", "delegação"],
        outNote: "fora do escopo",
      },
    },
    evaluation: {
      kicker: "Avaliação",
      title: "Hipóteses falseáveis, enunciadas antes dos experimentos",
      modesTitle: "Comparado com",
      modes: [
        ["B0", "MCP direto, sem cache para tools/call"],
        ["B1", "um cache de correspondência exata dentro de cada agente"],
        ["B5", "um cache compartilhado e sem assinatura no gateway, como os gateways MCP fazem"],
        ["B2", "IDEM: agentes → edge (PIT + CS) → produtor"],
      ] as [string, string][],
      expTitle: "Experimentos",
      exps: [
        ["E1", "microbenchmarks de criptografia e canonicalização"],
        ["E2", "simulação guiada por traces sobre o motor real, com semente"],
        ["E4", "NDN nativo em forwarders NFD no Docker, com perda via netem"],
        ["E5", "bateria adversarial: adulteração, falsificação, repetição, vazamento de privados"],
      ] as [string, string][],
      hypTitle: "Hipóteses",
      hyps: [
        ["H1", "menos chamadas chegam ao produtor do que com B0 e B1"],
        ["H2", "latência p50 e p95 cai; uma falta custa pouco"],
        ["H3", "nenhum Data adulterado aceito, nenhum privado vazado"],
        ["H4", "o cache no caminho ajuda sob perda e em vários saltos"],
        ["H5", "mais do que um cache compartilhado sem assinatura (B5) dá"],
        ["H6", "a agregação na PIT cresce com rajadas emitidas por código"],
      ] as [string, string][],
      note: "Situações calculadas a partir de experiments/results pelas regras da spec 05, como em /benchmarks.",
    },
    results: {
      kicker: "Resultados até agora",
      title: "O que as execuções registradas mostram",
      note: "Lido das pastas de execução registradas, como todo número em /benchmarks, onde cada um tem as suas sementes e o id da execução.",
      link: "Abrir os benchmarks",
    },
    next: {
      kicker: "Próximos passos",
      title: "O que ainda está em aberto",
      items: [
        "**E3, traces de agentes reais.** Não encontrei trace público com agentes cooperando, argumentos e timestamps. Opções: um enxame real com orçamento, ou o DynamicMCPBench como substituto de agente único [DYNAMICMCPBENCH].",
        "**E4 com mais sementes**, e um timer de retransmissão baseado no RTT para o consumidor nativo.",
        "**Trabalho futuro**: correspondência semântica de requisições parecidas, e cifrar resultados `private` para caches compartilhados.",
        "**Onde publicar**: o AgentNet, no IEEE ICNP, lista proveniência e ICN entre os temas [AGENTNET-2026]; um artigo para o SBRC 2027 é uma opção, não um compromisso.",
      ],
      discuss: "Para discutir",
      questions: ["Qual opção de E3 vale o custo?", "Qual venue combina com a contribuição?"],
    },
    refs: {
      kicker: "Referências",
      title: "Fontes citadas nestes slides",
      note: "Entradas em ABNT da bibliografia do projeto (spec/08-references.md).",
    },
  },
);

export type PresentationMessages = (typeof presentation)["en"];
