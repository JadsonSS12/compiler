const { Lexer, TiposToken } = require('./lexer');

const codigo = `
int x, y;
func int soma(int a, int b) {
  return a + b;
}
`;

const lexer = new Lexer(codigo);
const tokens = lexer.analisar();

tokens.forEach(t => console.log(t.toString()));