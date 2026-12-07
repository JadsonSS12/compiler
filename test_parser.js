// test_parser.js
const { Lexer, TiposToken } = require('./lexer');
const { parsear } = require('./parser');
const { NoAST } = require('./ast');

function testar(nome, codigo, devePassar) {
  console.log(`\n=== TESTE: ${nome} ===`);
  try {
    const tokens = new Lexer(codigo).analisar();
    const ast = parsear(tokens);
    if (devePassar) {
      console.log('✅ OK');
      console.log(ast.toString());
    } else {
      console.log('❌ FALHOU: deveria falhar mas passou');
    }
  } catch (e) {
    if (!devePassar) {
      console.log('✅ OK (falhou como esperado)');
      console.log('  ' + e.message.split('\n')[0]);
    } else {
      console.log('❌ ERRO INESPERADO:');
      console.log('  ' + e.message);
    }
  }
}

// --- Casos válidos ---
testar('Declaração + função simples', `
int x, y;
func int soma(int a, int b) {
  return a + b;
}
`, true);

testar('Programa completo', `
int x, y;
bool ativo;

func int soma(int a, int b) {
  return a + b;
}

func void principal() {
  int n;
  n = soma(2, 3);
  if (n >= 5) {
    print(n);
  } else {
    print(0);
  }
  while (n > 0) {
    n = n - 1;
    if (n == 2) break;
    if (n == 1) continue;
  }
}
`, true);

testar('Expressões fatoradas (precedência)', `
int x;
func void f() {
  x = 1 + 2 * 3;
  x = (1 + 2) * 3;
  x = -x + 5;
}
`, true);

// --- Casos inválidos ---
testar('Falta ponto-e-vírgula', `
int x, y
func int soma(int a, int b) { return a + b; }
`, false);

testar('If malformado', `
func void f() {
  if x > 0 { }
}
`, false);

testar('Chamada sem parênteses em atribuição', `
func void f() {
  x = soma 2, 3;
}
`, false);