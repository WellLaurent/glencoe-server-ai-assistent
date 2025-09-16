@{%
function join(x) { return x.join(""); }

const moo = require("moo");

const lexer = moo.compile({
	Feature: /"[^\"<>]+"/,
	UnaryTerm: ["not"],
	BinaryTerm: ["implies", "equiv", "excludes"],
	NaryTerm: ["and", "or", "xor"],
	LParen: "(",
	RParen: ")",
	Comma: ",",
	WhiteSpace: { match: /\s+/, lineBreaks: true }
});

%}

@lexer lexer

TERM			->	FEATURE_TERM 											{% join %}
				 |	UNARY_TERM 												{% join %}
				 |	BINARY_TERM												{% join %}
				 |	NARY_TERM												{% join %}

FEATURE_TERM	->	%Feature												{% id %}

UNARY_TERM		->	%UnaryTerm _ %LParen _ TERM _ %RParen					{% join %}
BINARY_TERM		->	%BinaryTerm _ %LParen _ TERM _ %Comma _ TERM _ %RParen	{% join %}

NARY_TERM		->	%NaryTerm _ %LParen NARY_OPERANDS %RParen				{% join %}

NARY_OPERANDS	->	_ TERM _												{% join %}
				 |	_ TERM _ %Comma NARY_OPERANDS 							{% join %}

_				->	%WhiteSpace:?											{% () => null %}
