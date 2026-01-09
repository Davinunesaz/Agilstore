const fs = require("fs");
const readline = require("readline");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const FILE = "produtos.json";


function carregarProdutos() {
  if (!fs.existsSync(FILE)) return [];
  return JSON.parse(fs.readFileSync(FILE, "utf8"));
}

function salvarProdutos(produtos) {
  fs.writeFileSync(FILE, JSON.stringify(produtos, null, 2));
}

function gerarId(produtos) {
  return produtos.length > 0
    ? Math.max(...produtos.map(p => p.id)) + 1
    : 1;
}

function perguntar(pergunta) {
  return new Promise(resolve => rl.question(pergunta, resolve));
}


async function adicionarProduto() {
  const produtos = carregarProdutos();

  const nome = await perguntar("Nome do produto: ");
  const categoria = await perguntar("Categoria: ");
  const quantidade = Number(await perguntar("Quantidade em estoque: "));
  const preco = Number(await perguntar("Preço: "));

  if (!nome || !categoria || quantidade < 0 || preco < 0) {
    console.log("❌ Dados inválidos.");
    return;
  }

  const produto = {
    id: gerarId(produtos),
    nome,
    categoria,
    quantidade,
    preco
  };

  produtos.push(produto);
  salvarProdutos(produtos);

  console.log("✅ Produto adicionado com sucesso!");
}

function listarProdutos() {
  const produtos = carregarProdutos();

  if (produtos.length === 0) {
    console.log("⚠️ Nenhum produto cadastrado.");
    return;
  }

  console.table(produtos);
}

async function atualizarProduto() {
  const produtos = carregarProdutos();
  const id = Number(await perguntar("Informe o ID do produto: "));
  const produto = produtos.find(p => p.id === id);

  if (!produto) {
    console.log("❌ Produto não encontrado.");
    return;
  }

  const nome = await perguntar(`Novo nome (${produto.nome}): `);
  const categoria = await perguntar(`Nova categoria (${produto.categoria}): `);
  const quantidade = await perguntar(`Nova quantidade (${produto.quantidade}): `);
  const preco = await perguntar(`Novo preço (${produto.preco}): `);

  if (nome) produto.nome = nome;
  if (categoria) produto.categoria = categoria;
  if (quantidade) produto.quantidade = Number(quantidade);
  if (preco) produto.preco = Number(preco);

  salvarProdutos(produtos);
  console.log("✅ Produto atualizado com sucesso!");
}

async function excluirProduto() {
  const produtos = carregarProdutos();
  const id = Number(await perguntar("Informe o ID do produto: "));
  const index = produtos.findIndex(p => p.id === id);

  if (index === -1) {
    console.log("❌ Produto não encontrado.");
    return;
  }

  const confirmacao = await perguntar("Tem certeza que deseja excluir? (s/n): ");
  if (confirmacao.toLowerCase() !== "s") {
    console.log("❎ Operação cancelada.");
    return;
  }

  produtos.splice(index, 1);
  salvarProdutos(produtos);
  console.log("🗑 Produto excluído com sucesso!");
}

async function buscarProduto() {
  const produtos = carregarProdutos();
  const termo = await perguntar("Buscar por ID ou nome: ");

  let resultado;

  if (!isNaN(termo)) {
    resultado = produtos.find(p => p.id === Number(termo));
  } else {
    resultado = produtos.filter(p =>
      p.nome.toLowerCase().includes(termo.toLowerCase())
    );
  }

  if (!resultado || resultado.length === 0) {
    console.log("❌ Nenhum produto encontrado.");
    return;
  }

  console.table(resultado);
}


async function menu() {
  console.log(`
=== AGILSTORE ===
1. Adicionar Produto
2. Listar Produtos
3. Atualizar Produto
4. Excluir Produto
5. Buscar Produto
0. Sair
`);

  const opcao = await perguntar("Escolha uma opção: ");

  switch (opcao) {
    case "1":
      await adicionarProduto();
      break;
    case "2":
      listarProdutos();
      break;
    case "3":
      await atualizarProduto();
      break;
    case "4":
      await excluirProduto();
      break;
    case "5":
      await buscarProduto();
      break;
    case "0":
      rl.close();
      return;
    default:
      console.log("❌ Opção inválida.");
  }

  menu();
}

menu();
