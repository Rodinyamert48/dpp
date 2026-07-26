class DPPHata(Exception):
    def __init__(self, mesaj, satir=None):
        self.mesaj = mesaj
        self.satir = satir
        self._tam_mesaj_olustur()

    def _tam_mesaj_olustur(self):
        satir_str = f"\nSatir {self.satir}\n" if self.satir is not None else ""
        self.tam_mesaj = f"{satir_str}\n{self.mesaj}\n"

    def __str__(self):
        return self.tam_mesaj


class LexerHatasi(DPPHata):
    def __init__(self, mesaj, satir=None, karakter=None):
        self.karakter = karakter
        ek = f"\nBeklenmeyen karakter: {karakter}" if karakter else ""
        super().__init__(f"{mesaj}{ek}", satir)


class ParserHatasi(DPPHata):
    def __init__(self, mesaj, satir=None):
        super().__init__(f"{mesaj}", satir)


class YurutmeHatasi(DPPHata):
    def __init__(self, mesaj, satir=None):
        super().__init__(f"{mesaj}", satir)


class TanimsizDegiskenHatasi(DPPHata):
    def __init__(self, isim, satir=None):
        self.isim = isim
        super().__init__(
            f"Tanimlanmamis degisken:\n\n{isim}",
            satir
        )


class TanimsizFonksiyonHatasi(DPPHata):
    def __init__(self, isim, satir=None):
        self.isim = isim
        super().__init__(
            f"Tanimlanmamis fonksiyon:\n\n{isim}",
            satir
        )


class TipHatasi(DPPHata):
    def __init__(self, mesaj, satir=None):
        super().__init__(f"Tip hatasi: {mesaj}", satir)
