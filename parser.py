from keywords import Token, TT, ANAHTAR_KELIMELER, TIP_ANAHTARLARI
from errors import ParserHatasi


class ASTNode:
    pass


class Program(ASTNode):
    def __init__(self, ifadeler):
        self.ifadeler = ifadeler


class VarBildirimi(ASTNode):
    def __init__(self, tip, isim, deger):
        self.tip = tip
        self.isim = isim
        self.deger = deger


class Atama(ASTNode):
    def __init__(self, isim, deger):
        self.isim = isim
        self.deger = deger


class Yazdir(ASTNode):
    def __init__(self, ifade):
        self.ifade = ifade


class Eger(ASTNode):
    def __init__(self, kosul, govde, degilse_govde=None):
        self.kosul = kosul
        self.govde = govde
        self.degilse_govde = degilse_govde


class Iken(ASTNode):
    def __init__(self, kosul, govde):
        self.kosul = kosul
        self.govde = govde


class Dongu(ASTNode):
    def __init__(self, degisken, baslangic, bitis, govde):
        self.degisken = degisken
        self.baslangic = baslangic
        self.bitis = bitis
        self.govde = govde


class FonksiyonTanim(ASTNode):
    def __init__(self, isim, parametreler, govde):
        self.isim = isim
        self.parametreler = parametreler
        self.govde = govde


class FonksiyonCagri(ASTNode):
    def __init__(self, isim, argumanlar):
        self.isim = isim
        self.argumanlar = argumanlar


class Don(ASTNode):
    def __init__(self, deger=None):
        self.deger = deger


class IkiliIslem(ASTNode):
    def __init__(self, sol, operator, sag):
        self.sol = sol
        self.operator = operator
        self.sag = sag


class TekliIslem(ASTNode):
    def __init__(self, operator, operand):
        self.operator = operator
        self.operand = operand


class SayiDegeri(ASTNode):
    def __init__(self, deger):
        self.deger = deger


class MetinDegeri(ASTNode):
    def __init__(self, deger):
        self.deger = deger


class MantikDegeri(ASTNode):
    def __init__(self, deger):
        self.deger = deger


class Degisken(ASTNode):
    def __init__(self, isim):
        self.isim = isim


class OkuIfade(ASTNode):
    def __init__(self, prompt):
        self.prompt = prompt


class TurDonusumu(ASTNode):
    def __init__(self, tur, ifade):
        self.tur = tur
        self.ifade = ifade


class Parser:
    def __init__(self, tokens):
        self.tokens = tokens
        self.konum = 0

    def _suanki(self):
        if self.konum < len(self.tokens):
            return self.tokens[self.konum]
        return Token(TT["EOF"], None, 0, 0)

    def _tuket(self):
        token = self._suanki()
        self.konum += 1
        return token

    def _bak_tip(self, tip):
        return self._suanki().tip == tip

    def _bak_keyword(self, kelime):
        return self._bak_tip("KEYWORD") and self._suanki().deger == kelime

    def _esle_tip(self, tip):
        if self._bak_tip(tip):
            return self._tuket()
        return None

    def _esle_keyword(self, kelime):
        if self._bak_keyword(kelime):
            return self._tuket()
        return None

    def _bekle(self, tip, hata_mesaji=""):
        if self._bak_tip(tip):
            return self._tuket()
        token = self._suanki()
        if not hata_mesaji:
            hata_mesaji = f"Beklenen: {tip}, bulunan: {token.tip} ({token.deger})"
        raise ParserHatasi(hata_mesaji, token.satir)

    def _bekle_keyword(self, kelime, hata_mesaji=""):
        if self._bak_keyword(kelime):
            return self._tuket()
        token = self._suanki()
        if not hata_mesaji:
            hata_mesaji = f"Beklenen: '{kelime}', bulunan: {token.deger}"
        raise ParserHatasi(hata_mesaji, token.satir)

    def cozumle(self):
        ifadeler = self._ifadeleri_cozumle()
        return Program(ifadeler)

    def _ifadeleri_cozumle(self):
        ifadeler = []
        while not self._bak_tip("EOF"):
            if self._bak_tip("NEWLINE"):
                self._tuket()
                continue
            if self._bak_tip("DEDENT"):
                break
            ifadeler.append(self._ifade_cozumle())
        return ifadeler

    def _ifade_cozumle(self):
        token = self._suanki()

        if token.tip == TT["KEYWORD"]:
            if token.deger in TIP_ANAHTARLARI:
                return self._var_bildirimi()
            return self._anahtar_ifade()

        if token.tip == TT["IDENTIFIER"]:
            isim = token.deger
            self._tuket()
            if self._bak_tip("EQ"):
                self._tuket()
                deger = self._ifade()
                return Atama(isim, deger)
            elif self._bak_tip("LPAREN"):
                self._tuket()
                argumanlar = self._argumanlari_oku()
                return FonksiyonCagri(isim, argumanlar)
            else:
                return Degisken(isim)

        raise ParserHatasi(
            f"Beklenmeyen token: {token.deger or token.tip}",
            token.satir
        )

    def _anahtar_ifade(self):
        kw = self._suanki().deger

        if kw == "say":
            return self._yazdir()
        elif kw == "eger":
            return self._eger()
        elif kw == "iken":
            return self._iken()
        elif kw == "dongu":
            return self._dongu()
        elif kw == "fonksiyon":
            return self._fonksiyon_tanimi()
        elif kw == "don":
            return self._don()
        elif kw == "oku":
            return self._oku_ifade()

        token = self._tuket()
        raise ParserHatasi(
            f"Beklenmeyen anahtar kelime: '{token.deger}'",
            token.satir
        )

    def _var_bildirimi(self):
        tip_token = self._tuket()
        tip = tip_token.deger

        isim_token = self._bekle(TT["IDENTIFIER"],
            f"Degisken ismi bekleniyor. Satir {self._suanki().satir}")
        isim = isim_token.deger

        self._bekle(TT["EQ"], "= bekleniyor")

        deger = self._ifade()
        return VarBildirimi(tip, isim, deger)

    def _yazdir(self):
        self._tuket()
        ifade = self._ifade()
        return Yazdir(ifade)

    def _eger(self):
        self._tuket()
        kosul = self._ifade()

        self._bekle(TT["COLON"], "Iki nokta (:) bekleniyor")

        govde = self._govde_oku()

        degilse_govde = None
        if self._bak_keyword("degilse"):
            self._tuket()
            self._bekle(TT["COLON"])
            degilse_govde = self._govde_oku()

        return Eger(kosul, govde, degilse_govde)

    def _iken(self):
        self._tuket()
        kosul = self._ifade()

        self._bekle(TT["COLON"], "Iki nokta (:) bekleniyor")

        govde = self._govde_oku()
        return Iken(kosul, govde)

    def _dongu(self):
        self._tuket()

        degisken_token = self._bekle(TT["IDENTIFIER"],
            "Dongu degiskeni bekleniyor")
        degisken = degisken_token.deger

        self._bekle(TT["EQ"], "= bekleniyor")

        baslangic = self._ifade()

        self._bekle_keyword("dan", "'dan' anahtar kelimesi bekleniyor")

        bitis = self._ifade()

        self._bekle(TT["COLON"], "Iki nokta (:) bekleniyor")

        govde = self._govde_oku()
        return Dongu(degisken, baslangic, bitis, govde)

    def _fonksiyon_tanimi(self):
        self._tuket()

        isim_token = self._bekle(TT["IDENTIFIER"],
            "Fonksiyon ismi bekleniyor")
        isim = isim_token.deger

        self._bekle(TT["LPAREN"], "( bekleniyor")

        parametreler = []
        if not self._bak_tip("RPAREN"):
            ilk = self._bekle(TT["IDENTIFIER"])
            parametreler.append(ilk.deger)
            while self._esle_tip("COMMA"):
                param = self._bekle(TT["IDENTIFIER"])
                parametreler.append(param.deger)

        self._bekle(TT["RPAREN"], ") bekleniyor")

        self._bekle(TT["COLON"], "Iki nokta (:) bekleniyor")

        govde = self._govde_oku()
        return FonksiyonTanim(isim, parametreler, govde)

    def _don(self):
        self._tuket()
        if self._bak_tip("NEWLINE") or self._bak_tip("DEDENT") or self._bak_tip("EOF") or self._bak_tip("COLON"):
            return Don(None)
        deger = self._ifade()
        return Don(deger)

    def _oku_ifade(self):
        self._tuket()
        prompt = self._ifade()
        return OkuIfade(prompt)

    def _govde_oku(self):
        self._bekle(TT["NEWLINE"])
        self._bekle(TT["INDENT"])
        ifadeler = self._ifadeleri_cozumle()
        self._bekle(TT["DEDENT"])
        return ifadeler

    def _argumanlari_oku(self):
        argumanlar = []
        if not self._bak_tip("RPAREN"):
            argumanlar.append(self._ifade())
            while self._esle_tip("COMMA"):
                argumanlar.append(self._ifade())
        self._bekle(TT["RPAREN"], ") bekleniyor")
        return argumanlar

    def _ifade(self):
        return self._karsilastirma()

    def _karsilastirma(self):
        sol = self._aritmetik()
        while self._bak_tip("EQ_EQ") or self._bak_tip("NEQ") or \
              self._bak_tip("GT") or self._bak_tip("LT") or \
              self._bak_tip("GTE") or self._bak_tip("LTE"):
            op_token = self._tuket()
            op_isimleri = {"EQ_EQ": "==", "NEQ": "!=", "GT": ">", "LT": "<", "GTE": ">=", "LTE": "<="}
            op = op_isimleri[op_token.tip]
            sag = self._aritmetik()
            sol = IkiliIslem(sol, op, sag)
        return sol

    def _aritmetik(self):
        sol = self._terim()
        while self._bak_tip("PLUS") or self._bak_tip("MINUS"):
            op_token = self._tuket()
            op = "+" if op_token.tip == TT["PLUS"] else "-"
            sag = self._terim()
            sol = IkiliIslem(sol, op, sag)
        return sol

    def _terim(self):
        sol = self._carpan()
        while self._bak_tip("MUL") or self._bak_tip("DIV") or self._bak_tip("MOD"):
            op_token = self._tuket()
            op_map = {TT["MUL"]: "*", TT["DIV"]: "/", TT["MOD"]: "%"}
            op = op_map[op_token.tip]
            sag = self._carpan()
            sol = IkiliIslem(sol, op, sag)
        return sol

    def _carpan(self):
        if self._bak_tip("PLUS") or self._bak_tip("MINUS"):
            op_token = self._tuket()
            op = "+" if op_token.tip == TT["PLUS"] else "-"
            operand = self._carpan()
            return TekliIslem(op, operand)
        return self._birincil()

    def _birincil(self):
        token = self._tuket()

        if token.tip == TT["INT"]:
            return SayiDegeri(token.deger)
        elif token.tip == TT["FLOAT"]:
            return SayiDegeri(token.deger)
        elif token.tip == TT["STRING"]:
            return MetinDegeri(token.deger)
        elif token.tip == TT["IDENTIFIER"]:
            if self._bak_tip("LPAREN"):
                self._tuket()
                argumanlar = self._argumanlari_oku()
                return FonksiyonCagri(token.deger, argumanlar)
            return Degisken(token.deger)
        elif token.tip == TT["KEYWORD"] and token.deger == "dogru":
            return MantikDegeri(True)
        elif token.tip == TT["KEYWORD"] and token.deger == "yanlis":
            return MantikDegeri(False)
        elif token.tip == TT["KEYWORD"] and token.deger in TIP_ANAHTARLARI and self._bak_tip("LPAREN"):
            tur = token.deger
            self._tuket()
            arguman = self._ifade()
            self._bekle(TT["RPAREN"], ") bekleniyor")
            return TurDonusumu(tur, arguman)

        elif token.tip == TT["KEYWORD"] and token.deger == "oku":
            prompt = self._ifade()
            return OkuIfade(prompt)
        elif token.tip == TT["LPAREN"]:
            ifade = self._ifade()
            self._bekle(TT["RPAREN"], ") bekleniyor")
            return ifade
        else:
            raise ParserHatasi(
                f"Beklenmeyen token: {token.deger or token.tip}",
                token.satir
            )
