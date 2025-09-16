// Generated automatically by nearley, version 2.19.1
// http://github.com/Hardmath123/nearley
(function () {
  function id (x) { return x[0]; }

  function join (x) { return x.join(''); }

  const moo = require('moo');

  const lexer = moo.compile({
    Feature: /"[^\"<>]+"/,
    UnaryTerm: ['not'],
    BinaryTerm: ['implies', 'equiv', 'excludes'],
    NaryTerm: ['and', 'or', 'xor'],
    LParen: '(',
    RParen: ')',
    Comma: ',',
    WhiteSpace: { match: /\s+/, lineBreaks: true }
  });

  const grammar = {
    Lexer: lexer,
    ParserRules: [
      { name: 'TERM', symbols: ['FEATURE_TERM'], postprocess: join },
      { name: 'TERM', symbols: ['UNARY_TERM'], postprocess: join },
      { name: 'TERM', symbols: ['BINARY_TERM'], postprocess: join },
      { name: 'TERM', symbols: ['NARY_TERM'], postprocess: join },
      { name: 'FEATURE_TERM', symbols: [(lexer.has('Feature') ? { type: 'Feature' } : Feature)], postprocess: id },
      { name: 'UNARY_TERM', symbols: [(lexer.has('UnaryTerm') ? { type: 'UnaryTerm' } : UnaryTerm), '_', (lexer.has('LParen') ? { type: 'LParen' } : LParen), '_', 'TERM', '_', (lexer.has('RParen') ? { type: 'RParen' } : RParen)], postprocess: join },
      { name: 'BINARY_TERM', symbols: [(lexer.has('BinaryTerm') ? { type: 'BinaryTerm' } : BinaryTerm), '_', (lexer.has('LParen') ? { type: 'LParen' } : LParen), '_', 'TERM', '_', (lexer.has('Comma') ? { type: 'Comma' } : Comma), '_', 'TERM', '_', (lexer.has('RParen') ? { type: 'RParen' } : RParen)], postprocess: join },
      { name: 'NARY_TERM', symbols: [(lexer.has('NaryTerm') ? { type: 'NaryTerm' } : NaryTerm), '_', (lexer.has('LParen') ? { type: 'LParen' } : LParen), 'NARY_OPERANDS', (lexer.has('RParen') ? { type: 'RParen' } : RParen)], postprocess: join },
      { name: 'NARY_OPERANDS', symbols: ['_', 'TERM', '_'], postprocess: join },
      { name: 'NARY_OPERANDS', symbols: ['_', 'TERM', '_', (lexer.has('Comma') ? { type: 'Comma' } : Comma), 'NARY_OPERANDS'], postprocess: join },
      { name: '_$ebnf$1', symbols: [(lexer.has('WhiteSpace') ? { type: 'WhiteSpace' } : WhiteSpace)], postprocess: id },
      { name: '_$ebnf$1', symbols: [], postprocess: function (d) { return null; } },
      { name: '_', symbols: ['_$ebnf$1'], postprocess: () => null }
    ],
    ParserStart: 'TERM'
  };
  if (typeof module !== 'undefined' && typeof module.exports !== 'undefined') {
    module.exports = grammar;
  } else {
    window.grammar = grammar;
  }
})();
