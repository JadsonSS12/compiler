// Definição dos nós da Árvore Sintática Abstrata (AST)

class NoAST {
  constructor(tipo, props = {}) {
    this.tipo = tipo;
    Object.assign(this, props);
  }
  toString(indent = '') {
    const filho = (n) => (n && n.toString ? n.toString(indent + '  ') : String(n));
    const linhas = [`${indent}${this.tipo}`];
    for (const [k, v] of Object.entries(this)) {
      if (k === 'tipo') continue;
      if (Array.isArray(v)) {
        linhas.push(`${indent}  ${k}: [`);
        for (const item of v) {
          linhas.push(item && item.toString ? item.toString(indent + '    ') : `${indent}    ${item}`);
        }
        linhas.push(`${indent}  ]`);
      } else if (v && v.toString && typeof v === 'object' && v.tipo) {
        linhas.push(`${indent}  ${k}:`);
        linhas.push(v.toString(indent + '    '));
      } else {
        linhas.push(`${indent}  ${k}: ${v}`);
      }
    }
    return linhas.join('\n');
  }
}

// --- Programa ---
const Programa = (declaracoes) => new NoAST('Programa', { declaracoes });

// --- Declarações ---
const DeclVar = (tipoVar, nomes) => new NoAST('DeclVar', { tipoVar, nomes });
const DeclFunc = (tipoRetorno, nome, params, corpo) =>
  new NoAST('DeclFunc', { tipoRetorno, nome, params, corpo });

// --- Parâmetros ---
const Param = (tipo, nome) => new NoAST('Param', { tipo, nome });

// --- Comandos (statements) ---
const Bloco = (comandos) => new NoAST('Bloco', { comandos });
const CmdAtribuicao = (nome, expr) => new NoAST('CmdAtribuicao', { nome, expr });
const CmdIf = (cond, entao, senao) => new NoAST('CmdIf', { cond, entao, senao });
const CmdWhile = (cond, corpo) => new NoAST('CmdWhile', { cond, corpo });
const CmdReturn = (expr) => new NoAST('CmdReturn', { expr });
const CmdBreak = () => new NoAST('CmdBreak', {});
const CmdContinue = () => new NoAST('CmdContinue', {});
const CmdPrint = (expr) => new NoAST('CmdPrint', { expr });
const CmdChamada = (nome, args) => new NoAST('CmdChamada', { nome, args });
const CmdVazio = () => new NoAST('CmdVazio', {});

// --- Expressões ---
const ExprBin = (op, esq, dir) => new NoAST('ExprBin', { op, esq, dir });
const ExprUn = (op, operando) => new NoAST('ExprUn', { op, operando });
const ExprChamada = (nome, args) => new NoAST('ExprChamada', { nome, args });
const ExprId = (nome) => new NoAST('ExprId', { nome });
const ExprNum = (valor) => new NoAST('ExprNum', { valor });
const ExprBool = (valor) => new NoAST('ExprBool', { valor });

module.exports = {
  NoAST,
  Programa,
  DeclVar,
  DeclFunc,
  Param,
  Bloco,
  CmdAtribuicao,
  CmdIf,
  CmdWhile,
  CmdReturn,
  CmdBreak,
  CmdContinue,
  CmdPrint,
  CmdChamada,
  CmdVazio,
  ExprBin,
  ExprUn,
  ExprChamada,
  ExprId,
  ExprNum,
  ExprBool,
};