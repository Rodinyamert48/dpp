TT = {
    "INT": "INT",
    "FLOAT": "FLOAT",
    "STRING": "STRING",
    "PLUS": "PLUS",
    "MINUS": "MINUS",
    "MUL": "MUL",
    "DIV": "DIV",
    "MOD": "MOD",
    "EQ": "EQ",
    "EQ_EQ": "EQ_EQ",
    "NEQ": "NEQ",
    "GT": "GT",
    "LT": "LT",
    "GTE": "GTE",
    "LTE": "LTE",
    "LPAREN": "LPAREN",
    "RPAREN": "RPAREN",
    "COLON": "COLON",
    "COMMA": "COMMA",
    "IDENTIFIER": "IDENTIFIER",
    "KEYWORD": "KEYWORD",
    "NEWLINE": "NEWLINE",
    "INDENT": "INDENT",
    "DEDENT": "DEDENT",
    "EOF": "EOF",
}

ANAHTAR_KELIMELER = {
    "say": "SAY",
    "eger": "EGER",
    "degilse": "DEGILSE",
    "iken": "IKEN",
    "dongu": "DONGU",
    "dan": "DAN",
    "fonksiyon": "FONKSIYON",
    "don": "DON",
    "int": "TIP_INT",
    "float": "TIP_FLOAT",
    "str": "TIP_STR",
    "bool": "TIP_BOOL",
    "dogru": "DOGRU",
    "yanlis": "YANLIS",
    "oku": "OKU",
}

IKI_KARAKTER_OP = {
    "==": "EQ_EQ",
    "!=": "NEQ",
    ">=": "GTE",
    "<=": "LTE",
}

TIP_ANAHTARLARI = {"int", "float", "str", "bool"}


class Token:
    def __init__(self, tip, deger, satir=0, sutun=0):
        self.tip = tip
        self.deger = deger
        self.satir = satir
        self.sutun = sutun

    def __repr__(self):
        return f"Token({self.tip}, {self.deger!r}, Satir={self.satir})"
