const { Lexer, TiposToken } = require('./lexer');

const codigo = `
int x, y, z;
func int soma(int a , int b) {
  return a + b;

`;

const lexer = new Lexer(codigo);
const tokens = lexer.analisar();

const erros = tokens.filter(t => t.tipo === TiposToken.ERRO);

if (erros.length > 0) {
  console.log(`=== ${erros.length} ERRO(S) LÉXICO(S) ===`);
  erros.forEach(e => {
    console.log(`  - linha ${e.linha}, col ${e.coluna}: ${e.valor}`);
  });
} else {
  console.log('=== TOKENS ===');
  tokens.forEach(t => console.log(t.toString()));
  console.log('\n=== Nenhum erro léxico encontrado ===');
}