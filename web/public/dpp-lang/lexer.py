from keywords import Token, TT, ANAHTAR_KELIMELER, IKI_KARAKTER_OP
from errors import LexerHatasi


class Lexer:
    def __init__(self, kaynak):
        self.kaynak = kaynak
        self.tokens = []
        self.girinti_seviyeleri = [0]
        self.satir = 1

    def _hata(self, mesaj, satir):
        raise LexerHatasi(mesaj, satir)

    def tokenize(self):
        satirlar = self.kaynak.split("\n")
        yeni_tokens = []
        parantez_derinligi = 0

        for i, satir in enumerate(satirlar):
            satir_num = i + 1
            satir_stripped = satir.lstrip()
            bos_satir = not satir_stripped or satir_stripped.startswith("#")

            if bos_satir:
                if i < len(satirlar) - 1:
                    yeni_tokens.append(Token(TT["NEWLINE"], None, satir_num, 1))
                continue

            girinti = len(satir) - len(satir.lstrip())

            if parantez_derinligi == 0:
                if girinti > self.girinti_seviyeleri[-1]:
                    self.girinti_seviyeleri.append(girinti)
                    yeni_tokens.append(Token(TT["INDENT"], girinti, satir_num, 1))
                elif girinti < self.girinti_seviyeleri[-1]:
                    while len(self.girinti_seviyeleri) > 1 and girinti < self.girinti_seviyeleri[-1]:
                        self.girinti_seviyeleri.pop()
                        yeni_tokens.append(Token(TT["DEDENT"], girinti, satir_num, 1))
                    if girinti != self.girinti_seviyeleri[-1]:
                        self._hata("Gecersiz girinti seviyesi", satir_num)

            satir_tokens = self._satiri_tokenize(satir_stripped, satir_num)

            parantez_derinligi = 0
            for t in satir_tokens:
                if t.tip == TT["LPAREN"]:
                    parantez_derinligi += 1
                elif t.tip == TT["RPAREN"]:
                    parantez_derinligi -= 1

            yeni_tokens.extend(satir_tokens)

            if i < len(satirlar) - 1 and parantez_derinligi == 0:
                yeni_tokens.append(Token(TT["NEWLINE"], None, satir_num, 1))

        while len(self.girinti_seviyeleri) > 1:
            self.girinti_seviyeleri.pop()
            yeni_tokens.append(Token(TT["DEDENT"], 0, self.satir, 1))

        yeni_tokens.append(Token(TT["EOF"], None, self.satir, 1))
        self.tokens = yeni_tokens
        return self.tokens

    def _satiri_tokenize(self, satir, satir_num):
        tokens = []
        i = 0
        while i < len(satir):
            karakter = satir[i]

            if karakter == "#":
                break
            if karakter in " \t\r":
                i += 1
                continue

            sutun = i + 1

            if karakter == '"':
                deger = self._string_oku(satir, i, satir_num)
                tokens.append(Token(TT["STRING"], deger, satir_num, sutun))
                i += len(deger) + 2
                continue

            if karakter == "." and i + 1 < len(satir) and satir[i + 1].isdigit():
                deger, tip = self._sayi_oku(satir, i)
                tokens.append(Token(tip, deger, satir_num, sutun))
                i += len(str(deger))
                continue

            if karakter.isdigit():
                deger, tip = self._sayi_oku(satir, i)
                tokens.append(Token(tip, deger, satir_num, sutun))
                i += len(str(deger))
                continue

            if karakter.isalpha() or karakter == "_":
                kelime = self._kelime_oku(satir, i)
                if kelime in IKI_KARAKTER_OP:
                    tokens.append(Token(TT[IKI_KARAKTER_OP[kelime]], kelime, satir_num, sutun))
                elif kelime in ANAHTAR_KELIMELER:
                    tokens.append(Token(TT["KEYWORD"], kelime, satir_num, sutun))
                else:
                    tokens.append(Token(TT["IDENTIFIER"], kelime, satir_num, sutun))
                i += len(kelime)
                continue

            if i + 1 < len(satir):
                iki_krk = satir[i:i + 2]
                if iki_krk in IKI_KARAKTER_OP:
                    tokens.append(Token(TT[IKI_KARAKTER_OP[iki_krk]], iki_krk, satir_num, sutun))
                    i += 2
                    continue

            if karakter == "+":
                tokens.append(Token(TT["PLUS"], None, satir_num, sutun))
            elif karakter == "-":
                tokens.append(Token(TT["MINUS"], None, satir_num, sutun))
            elif karakter == "*":
                tokens.append(Token(TT["MUL"], None, satir_num, sutun))
            elif karakter == "/":
                tokens.append(Token(TT["DIV"], None, satir_num, sutun))
            elif karakter == "%":
                tokens.append(Token(TT["MOD"], None, satir_num, sutun))
            elif karakter == "=":
                tokens.append(Token(TT["EQ"], None, satir_num, sutun))
            elif karakter == ">":
                tokens.append(Token(TT["GT"], None, satir_num, sutun))
            elif karakter == "<":
                tokens.append(Token(TT["LT"], None, satir_num, sutun))
            elif karakter == "(":
                tokens.append(Token(TT["LPAREN"], None, satir_num, sutun))
            elif karakter == ")":
                tokens.append(Token(TT["RPAREN"], None, satir_num, sutun))
            elif karakter == ":":
                tokens.append(Token(TT["COLON"], None, satir_num, sutun))
            elif karakter == ",":
                tokens.append(Token(TT["COMMA"], None, satir_num, sutun))
            else:
                self._hata(f"Beklenmeyen karakter: '{karakter}'", satir_num)
            i += 1

        return tokens

    def _sayi_oku(self, satir, baslangic):
        i = baslangic
        nokta_var = False
        while i < len(satir) and (satir[i].isdigit() or (satir[i] == "." and not nokta_var)):
            if satir[i] == ".":
                nokta_var = True
            i += 1
        deger_str = satir[baslangic:i]
        if nokta_var:
            return float(deger_str), TT["FLOAT"]
        return int(deger_str), TT["INT"]

    def _kelime_oku(self, satir, baslangic):
        i = baslangic
        while i < len(satir) and (satir[i].isalnum() or satir[i] == "_"):
            i += 1
        return satir[baslangic:i]

    def _string_oku(self, satir, baslangic, satir_num):
        i = baslangic + 1
        while i < len(satir) and satir[i] != '"':
            if satir[i] == "\\" and i + 1 < len(satir):
                i += 2
            else:
                i += 1
        if i >= len(satir):
            self._hata("String sonlanmadi. Tirnak eklemeyi unuttunuz.", satir_num)
        deger = satir[baslangic + 1:i]
        deger = deger.replace("\\n", "\n").replace('\\"', '"').replace("\\\\", "\\")
        return deger
