from parser import (
    Program, VarBildirimi, Atama, Yazdir, Eger, Iken, Dongu,
    FonksiyonTanim, FonksiyonCagri, Don, IkiliIslem, TekliIslem,
    SayiDegeri, MetinDegeri, MantikDegeri, Degisken, OkuIfade,
    TurDonusumu
)
from errors import YurutmeHatasi, TanimsizDegiskenHatasi, TanimsizFonksiyonHatasi, TipHatasi


class DonDegeri(Exception):
    def __init__(self, deger):
        self.deger = deger


class Ortam:
    def __init__(self, ust=None):
        self.degiskenler = {}
        self.fonksiyonlar = {}
        self.ust = ust

    def degisken_tanimla(self, isim, deger):
        self.degiskenler[isim] = deger

    def degisken_al(self, isim, satir=None):
        if isim in self.degiskenler:
            return self.degiskenler[isim]
        if self.ust:
            return self.ust.degisken_al(isim, satir)
        raise TanimsizDegiskenHatasi(isim, satir)

    def degisken_ata(self, isim, deger, satir=None):
        if isim in self.degiskenler:
            self.degiskenler[isim] = deger
            return
        if self.ust:
            self.ust.degisken_ata(isim, deger, satir)
            return
        self.degiskenler[isim] = deger

    def fonksiyon_tanimla(self, isim, fonksiyon):
        self.fonksiyonlar[isim] = fonksiyon

    def fonksiyon_al(self, isim, satir=None):
        if isim in self.fonksiyonlar:
            return self.fonksiyonlar[isim]
        if self.ust:
            return self.ust.fonksiyon_al(isim, satir)
        raise TanimsizFonksiyonHatasi(isim, satir)


class Interpreter:
    def __init__(self):
        self.ortam = Ortam()
        self.durdu = False

    def calistir(self, ast):
        try:
            self._program_calistir(ast)
        except DonDegeri:
            raise YurutmeHatasi("'don' ifadesi fonksiyon disinda kullanilamaz")

    def _program_calistir(self, node):
        for ifade in node.ifadeler:
            self._ifade_yurut(ifade)

    def _ifade_yurut(self, node, ortam=None):
        if ortam is None:
            ortam = self.ortam

        if isinstance(node, Program):
            for s in node.ifadeler:
                self._ifade_yurut(s, ortam)

        elif isinstance(node, VarBildirimi):
            deger = self._ifade_degerlendir(node.deger, ortam)
            ortam.degisken_tanimla(node.isim, deger)

        elif isinstance(node, Atama):
            deger = self._ifade_degerlendir(node.deger, ortam)
            ortam.degisken_ata(node.isim, deger, node.deger.satir if hasattr(node.deger, 'satir') else None)

        elif isinstance(node, Yazdir):
            deger = self._ifade_degerlendir(node.ifade, ortam)
            if isinstance(deger, bool):
                print("dogru" if deger else "yanlis")
            else:
                print(deger)

        elif isinstance(node, Eger):
            kosul = self._ifade_degerlendir(node.kosul, ortam)
            if kosul:
                for s in node.govde:
                    self._ifade_yurut(s, ortam)
            elif node.degilse_govde:
                for s in node.degilse_govde:
                    self._ifade_yurut(s, ortam)

        elif isinstance(node, Iken):
            while self._ifade_degerlendir(node.kosul, ortam):
                for s in node.govde:
                    self._ifade_yurut(s, ortam)

        elif isinstance(node, Dongu):
            baslangic = self._ifade_degerlendir(node.baslangic, ortam)
            bitis = self._ifade_degerlendir(node.bitis, ortam)
            for i in range(baslangic, bitis + 1):
                ortam_yerel = Ortam(ortam)
                ortam_yerel.degisken_tanimla(node.degisken, i)
                for s in node.govde:
                    self._ifade_yurut(s, ortam_yerel)

        elif isinstance(node, FonksiyonTanim):
            ortam.fonksiyon_tanimla(node.isim, node)

        elif isinstance(node, FonksiyonCagri):
            self._fonksiyon_cagir(node, ortam)

        elif isinstance(node, Don):
            if node.deger is not None:
                deger = self._ifade_degerlendir(node.deger, ortam)
                raise DonDegeri(deger)
            raise DonDegeri(None)

    def _ifade_degerlendir(self, node, ortam=None):
        if ortam is None:
            ortam = self.ortam

        if isinstance(node, SayiDegeri):
            return node.deger

        elif isinstance(node, MetinDegeri):
            return node.deger

        elif isinstance(node, MantikDegeri):
            return node.deger

        elif isinstance(node, Degisken):
            return ortam.degisken_al(node.isim, node.satir if hasattr(node, 'satir') else None)

        elif isinstance(node, IkiliIslem):
            sol = self._ifade_degerlendir(node.sol, ortam)
            sag = self._ifade_degerlendir(node.sag, ortam)
            return self._ikili_islem(sol, node.operator, sag)

        elif isinstance(node, TekliIslem):
            operand = self._ifade_degerlendir(node.operand, ortam)
            if node.operator == "-":
                return -operand
            return operand

        elif isinstance(node, FonksiyonCagri):
            return self._fonksiyon_cagir(node, ortam)

        elif isinstance(node, OkuIfade):
            prompt = self._ifade_degerlendir(node.prompt, ortam)
            return input(prompt)

        elif isinstance(node, TurDonusumu):
            deger = self._ifade_degerlendir(node.ifade, ortam)
            if node.tur == "int":
                return int(deger)
            elif node.tur == "float":
                return float(deger)
            elif node.tur == "str":
                if isinstance(deger, bool):
                    return "dogru" if deger else "yanlis"
                return str(deger)
            elif node.tur == "bool":
                return bool(deger)

    def _ikili_islem(self, sol, op, sag):
        if op == "+":
            return sol + sag
        elif op == "-":
            return sol - sag
        elif op == "*":
            return sol * sag
        elif op == "/":
            if sag == 0:
                raise YurutmeHatasi("Sifira bolme hatasi")
            return sol / sag
        elif op == "%":
            return sol % sag
        elif op == "==":
            return sol == sag
        elif op == "!=":
            return sol != sag
        elif op == ">":
            return sol > sag
        elif op == "<":
            return sol < sag
        elif op == ">=":
            return sol >= sag
        elif op == "<=":
            return sol <= sag

    def _fonksiyon_cagir(self, node, ortam):
        fonksiyon = ortam.fonksiyon_al(node.isim, node.satir if hasattr(node, 'satir') else None)

        if len(node.argumanlar) != len(fonksiyon.parametreler):
            raise YurutmeHatasi(
                f"'{node.isim}' fonksiyonu {len(fonksiyon.parametreler)} parametre bekliyor, "
                f"{len(node.argumanlar)} verildi"
            )

        yerel_ortam = Ortam(self.ortam)

        for param, arg in zip(fonksiyon.parametreler, node.argumanlar):
            deger = self._ifade_degerlendir(arg, ortam)
            yerel_ortam.degisken_tanimla(param, deger)

        try:
            for s in fonksiyon.govde:
                self._ifade_yurut(s, yerel_ortam)
        except DonDegeri as d:
            return d.deger

        return None
