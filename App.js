
import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Image,
  KeyboardAvoidingView,
  Platform,
  Alert,
  StyleSheet,
  Keyboard,
  InputAccessoryView,
  ActivityIndicator,
  Share,
  Switch,
  Animated,
  Easing,
  useWindowDimensions
} from "react-native";

import {
  SafeAreaProvider,
  SafeAreaView,
  useSafeAreaInsets
} from "react-native-safe-area-context";

import { useFonts, Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold } from "@expo-google-fonts/poppins";

import AsyncStorage from "@react-native-async-storage/async-storage";
import * as DocumentPicker from "expo-document-picker";
import { WebView } from "react-native-webview";
import * as FileSystem from "expo-file-system/legacy";

function HesapKaydirma({ children }) {
  const kaydirmaY = useRef(new Animated.Value(0)).current;
  const kirmiziY = kaydirmaY.interpolate({
    inputRange: [0, 64], outputRange: [0, -64], extrapolate: "clamp"
  });
  return (
    <View style={{ flex: 1, backgroundColor: "#FAFAFC", overflow: "hidden" }}>
      <Animated.View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, height: 64, backgroundColor: KIRMIZI, transform: [{ translateY: kirmiziY }] }} />
      <Animated.ScrollView style={{ flex: 1, backgroundColor: "transparent" }} stickyHeaderIndices={[1]} keyboardShouldPersistTaps="handled" scrollEventThrottle={16} onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: kaydirmaY } } }], { useNativeDriver: true })}>
        {children}
      </Animated.ScrollView>
    </View>
  );
}

function OyunPdfOnizleme({ uri }) {
  const [html, setHtml] = useState(null);
  const [hata, setHata] = useState(false);
  useEffect(() => {
    let aktif = true;
    FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 }).then(base64 => {
      if (!aktif) return;
      setHtml(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1"><style>html,body{margin:0;width:100%;height:100%;background:#F4F5F8;overflow:hidden}body{display:flex;justify-content:center;align-items:flex-start}canvas{display:block;position:absolute;left:0;top:0;transform-origin:0 0;touch-action:none}body{touch-action:none;overscroll-behavior:none}</style></head><body><canvas id="pdf"></canvas><script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script><script>
      (async function(){try {
        pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        const bytes=Uint8Array.from(atob(${JSON.stringify(base64)}),c=>c.charCodeAt(0));
        const doc=await pdfjsLib.getDocument({data:bytes,isEvalSupported:false}).promise;
        const page=await doc.getPage(1); const v=page.getViewport({scale:1});
        const canvas=document.getElementById('pdf'); let task;
        let zoom=1,x=0,y=0,w=0,h=0,last=null;
        const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
        function paint(){
          x=w*zoom<=innerWidth?(innerWidth-w*zoom)/2:clamp(x,innerWidth-w*zoom,0);
          y=h*zoom<=innerHeight?0:clamp(y,innerHeight-h*zoom,0);
          canvas.style.transform='translate('+x+'px,'+y+'px) scale('+zoom+')';
        }
        function point(t){const a=t[0],b=t[1];return b?{x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),n:2}:{x:a.clientX,y:a.clientY,d:0,n:1};}
        function reset(e){last=e.touches.length?point(e.touches):null;}
        document.addEventListener('touchstart',reset,{passive:true});
        document.addEventListener('touchend',reset,{passive:true});
        document.addEventListener('touchcancel',reset,{passive:true});
        document.addEventListener('touchmove',e=>{
          if(!e.touches.length)return;
          e.preventDefault(); const p=point(e.touches);
          if(last&&last.n===p.n){
            if(p.n===2&&last.d>0){const z=clamp(zoom*p.d/last.d,1,4);x=p.x-(last.x-x)*z/zoom;y=p.y-(last.y-y)*z/zoom;zoom=z;}
            else{x+=p.x-last.x;y+=p.y-last.y;}
            paint();
          }last=p;
        },{passive:false});
        async function draw(){if(task){task.cancel();try{await task.promise}catch(e){}} const scale=Math.min(innerWidth/v.width,innerHeight/v.height); if(!(scale>0))return; const dpr=Math.min(Math.max(devicePixelRatio||1,2)*2,4); const vp=page.getViewport({scale:scale*dpr}); canvas.width=Math.ceil(vp.width);canvas.height=Math.ceil(vp.height);w=v.width*scale;h=v.height*scale;canvas.style.width=w+'px';canvas.style.height=h+'px';paint();task=page.render({canvasContext:canvas.getContext('2d'),viewport:vp});try{await task.promise}catch(e){if(e.name!=='RenderingCancelledException')throw e}}
        await draw();window.addEventListener('resize',()=>draw().catch(fail));
      }catch(e){fail(e)}})();function fail(e){window.ReactNativeWebView.postMessage('pdf-error')}
      </script></body></html>`);
    }).catch(() => { if (aktif) setHata(true); });
    return () => { aktif = false; };
  }, [uri]);
  if (hata) return <View style={{flex:1,justifyContent:"center",alignItems:"center"}}><Text>PDF önizleme açılamadı.</Text></View>;
  if (!html) return <ActivityIndicator style={{flex:1}} color="#808691" />;
  return <WebView source={{html,baseUrl:"https://cdnjs.cloudflare.com/"}} originWhitelist={["*"]} javaScriptEnabled={true} scrollEnabled={false} bounces={false} showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false} style={{flex:1,backgroundColor:"#F4F5F8"}} containerStyle={{backgroundColor:"#F4F5F8"}} onMessage={e=>{if(e.nativeEvent.data==="pdf-error")setHata(true)}} onError={()=>setHata(true)} />;
}

const KIRMIZI = "#DC0004";
const UST_KIRMIZI = "#E62D35";
const KOYU = "#20232B";
const GRI = "#808691";
const ARKA_PLAN = "#F4F5F8";

const paraYaz = deger =>
  Number(deger).toLocaleString("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }) + " TL";

const oyunZamani = i => {
  const [g,a,y] = i.date.split('.').map(Number);
  const [s,d,sn] = (i.saat || (i.id > 100000000000 ? new Date(i.id).toTimeString().slice(0,8) : '00:00:00')).split(':').map(Number);
  return new Date(y,a-1,g,s,d,sn || 0).getTime();
};
const oyunSirala = (a,b) => oyunZamani(b)-oyunZamani(a) || (b.kesintiAnaId ?? b.id)-(a.kesintiAnaId ?? a.id) || (b.kesintiSira || 0)-(a.kesintiSira || 0);
const oyunKesintileri = { none: [0,0], bir: [1596,80], iki: [797,40] };
const oyunGrubu = (i,id) => i.id === id || i.kesintiAnaId === id;

const baslangicHareketleri = [
  {
    id: 1,
    name: "Oyun başlangıç ödülü",
    date: "15.11.2026",
    amount: 750,
    type: "in",
    other: "Oyun Merkezi"
  },
  {
    id: 2,
    name: "Market alışverişi",
    date: "14.11.2026",
    amount: -140,
    type: "out",
    other: "Oyun Market"
  },
  {
    id: 3,
    name: "Arkadaşa transfer",
    date: "13.11.2026",
    amount: -340,
    type: "out",
    other: ""
  },
  {
    id: 4,
    name: "Görev bonusu",
    date: "12.11.2026",
    amount: 1200,
    type: "in",
    other: "Oyun Merkezi"
  },

];

const stiller = StyleSheet.create({
  ekran: {
    flex: 1,
    backgroundColor: ARKA_PLAN
  },
  kart: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 17,
    marginBottom: 12
  },
  soluk: {
    color: GRI,
    fontSize: 12
  },
  dugme: {
    backgroundColor: KIRMIZI,
    borderRadius: 12,
    padding: 16,
    alignItems: "center"
  },
  dugmeYazisi: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 15
  }
});

function Yazi({ children, style }) {
  return (
    <Text style={[{ color: KOYU }, style]}>
      {children}
    </Text>
  );
}

function Dugme({ title, onPress, style }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[stiller.dugme, style]}
    >
      <Text style={stiller.dugmeYazisi}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

function UstBaslik({ title, back, right }) {
  return (
    <View style={{
      backgroundColor: KIRMIZI,
      padding: 18,
      paddingTop: 14,
      flexDirection: "row",
      alignItems: "center"
    }}>
      {back && (
        <TouchableOpacity
          onPress={back}
          style={{ marginRight: 16 }}
        >
          <Text style={{
            fontSize: 25,
            color: "#FFFFFF"
          }}>
            ‹
          </Text>
        </TouchableOpacity>
      )}

      <Text style={{
        color: "#FFFFFF",
        fontSize: 18,
        fontWeight: "800",
        flex: 1
      }}>
        {title}
      </Text>

      {right}
    </View>
  );
}

function ProfilSimgesi() {
  return (
    <View style={{
      width: 22,
      height: 22,
      alignItems: "center",
      justifyContent: "center"
    }}>
      <View style={{
        width: 6,
        height: 6,
        borderRadius: 3,
        borderWidth: 1.2,
        borderColor: "#FFFFFF",
        marginBottom: 1
      }} />
      <View style={{
        width: 12,
        height: 7,
        borderTopLeftRadius: 7,
        borderTopRightRadius: 7,
        borderBottomLeftRadius: 3,
        borderBottomRightRadius: 3,
        borderWidth: 1.2,
        borderColor: "#FFFFFF"
      }} />
    </View>
  );
}

function HareketFontYazi({ children, style }) {
  const duz = StyleSheet.flatten(style) || {};
  const font = Number(duz.fontWeight) >= 600 ? "Poppins_600SemiBold" : Number(duz.fontWeight) >= 500 ? "Poppins_500Medium" : "Poppins_400Regular";
  return <Text style={[{ color: KOYU }, style, { fontFamily: font, fontWeight: "normal" }]}>{children}</Text>;
}

function Uygulama({ kullanici, kullanicilar, kullaniciSec, kullaniciEkle, kullaniciSil, kullaniciAdDegistir, kullaniciSifreDegistir }) {
  const demoSifre = kullanici.demoSifre || "123456";
  const [dolarKuru, setDolarKuru] = useState("50,9451");
  const [hareketYukleniyor, setHareketYukleniyor] = useState(false);
  const [sifrePaneli, setSifrePaneli] = useState(false);
  const [yeniDemoSifre, setYeniDemoSifre] = useState("");
  const [sifreKaydediliyor, setSifreKaydediliyor] = useState(false);
  const [kullaniciPaneli, setKullaniciPaneli] = useState(false);
  const [yeniAd, setYeniAd] = useState("");
  const [adDuzenle, setAdDuzenle] = useState(null);
  const ilkAd = kullanici.ad.split(/\s+/)[0];
  const isimParcalari = kullanici.ad.trim().split(/\s+/).filter(Boolean);

const basHarfler = (
  (isimParcalari[0]?.[0] || "") +
  (isimParcalari.length > 1
    ? isimParcalari[isimParcalari.length - 1][0]
    : "")
).toLocaleUpperCase("tr-TR");
  const depoAnahtari = "zannat-demo-hesaplar-v1" + (kullanici.id === "ilk" ? "" : ":" + kullanici.id);
  const calismaAnahtari = "zannat-demo-calisma-v1:" + kullanici.id;
  const [fontlarHazir] = useFonts({ Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold });
  const guvenliAlan = useSafeAreaInsets();

  const [sayfa, setSayfa] = useState("login");
  const { width: ekranGenisligi } = useWindowDimensions();
  const kayma = useRef(new Animated.Value(0)).current;
  const gecmis = useRef(["login"]);
  const yon = useRef(1);
  const gorunenSayfa = sayfa === "login" && sifrePaneli ? "sifrePaneli" : sayfa === "login" && kullaniciPaneli ? "kullaniciPaneli" : sayfa;
  const oncekiSayfa = useRef(gorunenSayfa);
  React.useLayoutEffect(() => {
    if (oncekiSayfa.current === gorunenSayfa) return;
    const eski = oncekiSayfa.current;
    oncekiSayfa.current = gorunenSayfa;
    const geriYon = gorunenSayfa === "login" && (eski === "sifrePaneli" || eski === "kullaniciPaneli") ? -1 : (gorunenSayfa === "sifrePaneli" || gorunenSayfa === "kullaniciPaneli") ? 1 : yon.current;
    kayma.stopAnimation();
    kayma.setValue(geriYon * ekranGenisligi);
    Animated.timing(kayma, { toValue: 0, duration: 400, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    return () => kayma.stopAnimation();
  }, [gorunenSayfa, ekranGenisligi, kayma]);
  const sar = icerik => <View style={{flex:1, overflow:"hidden", backgroundColor: ARKA_PLAN}}><Animated.View style={{flex:1, transform:[{translateX:kayma}]}}>{icerik}</Animated.View></View>;
  const [sekme, setSekme] = useState("Ana sayfa");
  const [sifre, setSifre] = useState("");
  const sifreGirdisi = useRef(null);
  const [klavyeAcik, setKlavyeAcik] = useState(false);
  const varsayilanAyar = {numara:"0423-0393331", baslik:"BATMAN", sanal:"0423-0393331", arti:"2000", kalan:"2000", taksit:"1600", kart:"0821", puan:"3,52"};
  const [hesapAyar, setHesapAyar] = useState(varsayilanAyar);
  const [ayarForm, setAyarForm] = useState({});
  const [bakiye, setBakiye] = useState(kullanici.id === "ilk" ? 1819.20 : 0);
  const [hareketler, setHareketler] = useState(
    kullanici.id === "ilk" ? baslangicHareketleri : []
  );
  const [filtre, setFiltre] = useState("Tüm işlemler");
  const [islemArama, setIslemArama] = useState(false);
  const [islemSorgu, setIslemSorgu] = useState("");
  const [seciliIslem, setSeciliIslem] = useState(null);
  const [oyunPdfleri, setOyunPdfleri] = useState({});
  const [hesaplar, setHesaplar] = useState([]);
  const [hesapAdi, setHesapAdi] = useState("");
  const [aktifHesap, setAktifHesap] = useState(null);
  const [depoHazir, setDepoHazir] = useState(false);
  useEffect(() => {
    Promise.all([AsyncStorage.getItem(depoAnahtari), AsyncStorage.getItem(calismaAnahtari)]).then(([raw, calisma]) => {
      if (raw) setHesaplar(JSON.parse(raw));
      if (calisma) { const c = JSON.parse(calisma); setBakiye(c.bakiye); setHesapAyar({...varsayilanAyar,...c.hesapAyar}); setHareketler(c.hareketler); setOyunPdfleri(c.oyunPdfleri || {}); setAktifHesap(c.aktifHesap); setHesapAdi(c.hesapAdi || ""); }
      setDepoHazir(true);
    }).catch(() => Alert.alert("Depolama", "Kayıtlar okunamadı. Uygulamayı yeniden açın."));
  }, []);
  useEffect(() => {
    if (!depoHazir) return;
    AsyncStorage.setItem(calismaAnahtari, JSON.stringify({ bakiye, hareketler, oyunPdfleri, aktifHesap, hesapAdi, hesapAyar })).catch(() => Alert.alert("Depolama", "Oyun çalışma kaydı saklanamadı."));
  }, [depoHazir, bakiye, hareketler, oyunPdfleri, aktifHesap, hesapAdi, hesapAyar]);
  const hesaplariYaz = async yeni => {
    try {
      await AsyncStorage.setItem(depoAnahtari, JSON.stringify(yeni));
      setHesaplar(yeni); return true;
    } catch { Alert.alert("Depolama", "Kayıt saklanamadı."); return false; }
  };
  const [pdfGizli, setPdfGizli] = useState(false);
  const bosOyunFormu = () => ({ name: "EFT BANKALAR ARASI HESABA HAVALE", gonderen: "", monopolyKart: "", alici: "", aliciAdi: "", tutar: "", kurum: "", kurum2: "", date: new Date().toLocaleDateString("tr-TR"), saat: new Date().toLocaleTimeString("tr-TR"), referans: "", oyunReferans: "", kanal: "DİREKTMOBİL", type: "in", kesinti: "none" });
  const [oyunFormu, setOyunFormu] = useState(bosOyunFormu);
  const [formPdf, setFormPdf] = useState(null);
  const [duzenlenenId, setDuzenlenenId] = useState(null);
  const panelRef = useRef(null);
  const formSifirla = () => { setDuzenlenenId(null); setOyunFormu(bosOyunFormu()); setFormPdf(null); };
  const hesapKaydet = async () => {
    if (!depoHazir) return;
    if (!hesapAdi.trim()) { Alert.alert("Hesap adı", "Bir senaryo adı girin."); return; }
    const id = aktifHesap || String(Date.now());
    const kayit = { id, ad: hesapAdi.trim(), bakiye, hareketler, oyunPdfleri, hesapAyar };
    const yeni = [...hesaplar.filter(h => h.id !== id), kayit];
    if (await hesaplariYaz(yeni)) { setAktifHesap(id); Alert.alert("Oyun demosu", "Senaryo kaydedildi."); }
  };
  const hesapAc = h => Alert.alert("Senaryoyu aç", "Kaydedilmemiş değişiklikler kaybolabilir.", [
    {text: "İptal", style: "cancel"}, {text: "Aç", onPress: () => {
      setAktifHesap(h.id); setHesapAdi(h.ad); setBakiye(h.bakiye); setHesapAyar({...varsayilanAyar,...h.hesapAyar}); setHareketler(h.hareketler); setOyunPdfleri(h.oyunPdfleri || {}); setSeciliIslem(null); formSifirla(); setFiltre("Tüm işlemler"); setIslemSorgu("");
    }}]);
  const yeniHesap = () => Alert.alert("Yeni oyun senaryosu", "Kaydedilmemiş değişiklikler kaybolabilir.", [
    {text: "İptal", style: "cancel"}, {text: "Yeni", onPress: () => {
      setAktifHesap(null); setHesapAdi(""); setBakiye(0); setHesapAyar(varsayilanAyar); setHareketler([]); setOyunPdfleri({}); setSeciliIslem(null); formSifirla(); setFiltre("Tüm işlemler"); setIslemSorgu("");
    }}]);
  const hesapSil = h => Alert.alert("Senaryoyu sil", h.ad, [{text: "İptal", style: "cancel"}, {text: "Sil", style: "destructive", onPress: async () => {
    if (await hesaplariYaz(hesaplar.filter(k => k.id !== h.id))) { if (aktifHesap === h.id) setAktifHesap(null); }
  }}]);
  const oyunDuzenle = kayit => {
    const form = bosOyunFormu();
    Object.keys(form).forEach(k => { if (kayit[k] != null) form[k] = String(kayit[k]); });
    form.monopolyKart = String(form.monopolyKart || "").replace(/^MONOPOLY-/, "").slice(0, 40);
    form.gonderen = String(form.gonderen || "").split("-")[0];
    if (!kayit.aliciAdi) form.aliciAdi = kayit.other || "";
    if (!kayit.saat) form.saat = kayit.id > 100000000000 ? new Date(kayit.id).toTimeString().slice(0,8) : "00:00:00";
    form.tutar = Math.abs(kayit.amount).toFixed(2).replace('.', ',');
    setOyunFormu(form); setDuzenlenenId(kayit.id); setFormPdf(oyunPdfleri[kayit.id] || null);
    panelRef.current?.scrollTo({ y: 0, animated: true });
  };
  const oyunSil = kayit => Alert.alert("Oyun kaydını sil", "Bu sanal kayıt silinsin mi?", [
    { text: "Vazgeç", style: "cancel" },
    { text: "Sil", style: "destructive", onPress: () => {
      setHareketler(eski => eski.filter(i => !oyunGrubu(i,kayit.id)));
      setBakiye(eski => Math.round(eski*100 - hareketler.filter(i => oyunGrubu(i,kayit.id)).reduce((t,i) => t + Math.round(i.amount*100),0))/100);
      setOyunPdfleri(eski => { const yeni = {...eski}; delete yeni[kayit.id]; return yeni; });
      if (duzenlenenId === kayit.id) formSifirla();
      if (seciliIslem && oyunGrubu(seciliIslem,kayit.id)) setSeciliIslem(null);
    }}
  ]);
  const formDegistir = (alan, deger) => setOyunFormu(eski => ({ ...eski, [alan]: deger }));
  const formPdfSec = async () => {
    try {
      const sonuc = await DocumentPicker.getDocumentAsync({ type: "application/pdf", copyToCacheDirectory: true });
      if (!sonuc.canceled && sonuc.assets?.[0]) setFormPdf(sonuc.assets[0]);
    } catch { Alert.alert("PDF", "Dosya seçilemedi."); }
  };
  const oyunIslemiEkle = () => {
    const f = { ...oyunFormu, monopolyKart: oyunFormu.monopolyKart ? "" + oyunFormu.monopolyKart.trim().slice(0, 40) : "", iban: hesapAyar.sanal, alici: hesapAyar.sanal, name: "EFT BANKALAR ARASI HESABA HAVALE", kanal: "DİREKTMOBİL", gonderen: oyunFormu.gonderen.trim() ? oyunFormu.gonderen.trim().split("-")[0] + "-" + String(hesapAyar.numara).split("-").pop() : "" };
    const metin = f.tutar.trim();
    const miktar = Number(metin.includes(",") ? metin.replace(/\./g, "").replace(",", ".") : metin);
    const tarihEslesme = f.date.trim().match(/^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{4})$/);
    const [g,a,y] = tarihEslesme ? tarihEslesme.slice(1).map(Number) : [0,0,0];
    const saatEslesme = f.saat.trim().match(/^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?$/);
    const [ss,dd,sn] = saatEslesme ? [Number(saatEslesme[1]), Number(saatEslesme[2]), Number(saatEslesme[3] || 0)] : [-1,-1,-1];
    const iki = n => String(n).padStart(2, "0");
    const tarih = new Date(y,a-1,g);
    if (!f.name.trim() || !Number.isFinite(miktar) || miktar <= 0 || Math.round(miktar*100) <= 0 || !tarihEslesme || tarih.getDate() !== g || tarih.getMonth() !== a-1 || tarih.getFullYear() !== y || !saatEslesme || ss > 23 || dd > 59 || sn > 59) {
      Alert.alert("Eksik veya hatalı bilgi", "İşlem adı, pozitif tutar, GG.AA.YYYY tarih ve SS:DD saat gir."); return;
    }
    const amount = Math.round(miktar*100)/100 * (f.type === "out" ? -1 : 1);
    const onceki = hareketler.find(i => i.id === duzenlenenId);
    f.kesinti = f.type === "out" && oyunKesintileri[f.kesinti] ? f.kesinti : "none";
    const [komisyon, vergi] = oyunKesintileri[f.kesinti];
    const eskiKurus = hareketler.filter(i => oyunGrubu(i,duzenlenenId)).reduce((t,i) => t + Math.round(i.amount*100),0);
    const fark = (Math.round(amount*100) - komisyon - vergi - eskiKurus)/100;
    if (Math.round(bakiye*100) + Math.round(fark*100) < 0) { Alert.alert("Yetersiz oyun bakiyesi"); return; }
    const id = duzenlenenId ?? Math.max(Date.now(), ...hareketler.map(i => Number(i.id)+3));
    const kayit = { ...f, date: `${iki(g)}.${iki(a)}.${y}`, saat: `${iki(ss)}:${iki(dd)}:${iki(sn)}`, id, amount, other: f.aliciAdi, oyunKaydi: true };
    kayit.toplamTutar = (Math.abs(Math.round(amount*100)) + komisyon + vergi)/100;
    const kesintiSatirlari = [["Komisyon",komisyon],["Vergi",vergi]].flatMap(([ad,kurus],index) => kurus ? [{...kayit, id: -(id*10+index+1), kesintiAnaId:id, kesintiSira:index+1, kesintiTuru:ad, name:"Oyun demosu - " + ad, amount:-kurus/100, toplamTutar:kurus/100}] : []);
    setHareketler(eski => [kayit,...kesintiSatirlari,...eski.filter(i => !oyunGrubu(i,id))].sort(oyunSirala));
    setBakiye(eski => Math.round((eski + fark)*100)/100);
    setOyunPdfleri(eski => { const yeni = {...eski}; if (f.type === "out" && formPdf) yeni[id] = formPdf; else delete yeni[id]; return yeni; });
    if (seciliIslem && oyunGrubu(seciliIslem,id)) setSeciliIslem(kayit);
    formSifirla(); setFiltre("Tüm işlemler"); setIslemSorgu(""); Keyboard.dismiss();
    Alert.alert("Oyun demosu", onceki ? "Kayıt güncellendi." : "Kayıt eklendi.");
  };

  const pdfSec = async () => {
    try {
      const sonuc = await DocumentPicker.getDocumentAsync({ type: "application/pdf", copyToCacheDirectory: true });
      if (!sonuc.canceled && sonuc.assets?.[0] && seciliIslem) {
        const dosya = sonuc.assets[0];
        setOyunPdfleri(eski => ({ ...eski, [seciliIslem.id]: dosya }));
      }
    } catch { Alert.alert("PDF", "Dosya seçilemedi."); }
  };
  const [alici, setAlici] = useState("");
  const [tutar, setTutar] = useState("");
  const [aciklama, setAciklama] = useState("");
  const [banner, setBanner] = useState(0);
  const [girisSekmesi, setGirisSekmesi] = useState("Bireysel");
  const [ilkGirisBekliyor, setIlkGirisBekliyor] = useState(false);
  const ilkGirisZamanlayici = useRef(null);

  useEffect(() => {
    return () => clearTimeout(ilkGirisZamanlayici.current);
  }, []);

  const ilkGiriseBas = () => {
    if (ilkGirisBekliyor || !depoHazir) return;
    setIlkGirisBekliyor(true);
    ilkGirisZamanlayici.current = setTimeout(() => {
      setIlkGirisBekliyor(false);
      git("pin");
    }, 1000);
  };

// Şifre ekranı açılınca klavyeyi otomatik aç
useEffect(() => {
  if (sayfa !== "pin") return;

  setSifre("");

  const zamanlayici = setTimeout(() => {
    sifreGirdisi.current?.focus();
  }, 450);

  return () => clearTimeout(zamanlayici);
}, [sayfa]);

// 6 rakam girildikten sonra 2 saniye yükleme animasyonu göster
useEffect(() => {
  if (sayfa !== "pin" || sifre.length !== 6) return;

  Keyboard.dismiss();
  setKlavyeAcik(false);

  const zamanlayici = setTimeout(() => {
    Keyboard.dismiss();
    setKlavyeAcik(false);

    if (sifre === demoSifre) {
      setSifre("");
      git("home");
    } else {
      setSifre("");
      Alert.alert(
        "Demo şifre hatalı",
        "Demo şifre ayarlarından kodunu kontrol edebilirsin."
      );
    }
  }, 2000);

  return () => clearTimeout(zamanlayici);
}, [sayfa, sifre, demoSifre]);
  const git = (hedef, geriZorla = false) => {
    if (hedef === sayfa) return;
    const liste = gecmis.current;
    const index = liste.lastIndexOf(hedef);
    yon.current = geriZorla || index >= 0 ? -1 : 1;
    gecmis.current = index >= 0 ? liste.slice(0, index + 1) : [...liste, hedef];
    setSayfa(hedef);
  };
  const geri = () => git("home", true);

  function rakamGir(rakam) {
    if (rakam === "sil") {
      setSifre(eski => eski.slice(0, -1));
      return;
    }

    if (sifre.length >= 6) return;

    const yeniSifre = sifre + rakam;

    if (yeniSifre.length === 6) {
      if (yeniSifre === demoSifre) {
        setSifre("");
        git("home");
      } else {
        setSifre("");
        Alert.alert(
          "Demo şifre hatalı",
          "Demo şifre ayarlarından kodunu kontrol edebilirsin."
        );
      }
    } else {
      setSifre(yeniSifre);
    }
  }

  function transferYap() {
    const miktar = Number(
      tutar.replace(",", ".")
    );

    if (
      !alici.trim() ||
      !Number.isFinite(miktar) ||
      miktar <= 0
    ) {
      Alert.alert(
        "Eksik bilgi",
        "Alıcı ve geçerli tutar gir."
      );
      return;
    }

    if (miktar > bakiye) {
      Alert.alert("Yetersiz oyun bakiyesi");
      return;
    }

    const yeniIslem = {
      id: Date.now(),
      name: aciklama.trim() || "Oyun içi transfer",
      other: alici,
      date: new Date().toLocaleDateString("tr-TR"),
      amount: -miktar,
      type: "out"
    };

    setBakiye(eski =>
      Math.round((eski - miktar) * 100) / 100
    );

    setHareketler(eski => [yeniIslem, ...eski]);
    setSeciliIslem(yeniIslem);
    setAlici("");
    setTutar("");
    setAciklama("");
    git("receipt");
  }

  // Her simge bağımsızdır. PNG eklediğinde ilgili null değerini
  // yanındaki require(...) ifadesiyle değiştir. Diğerleri aynı kalır.
  const anaSayfaResmi = require("./assets/ana-sayfa.png")
  const transferlerResmi = require("./assets/transferler.png")
  const hesaplarResmi = require("./assets/hesaplar.png")
  const islemlerResmi = require("./assets/islemler.png")
  const gezinme = [
    ["⌂", "Ana sayfa", anaSayfaResmi, 42, 26],
    ["⇄", "Transferler", transferlerResmi, 42, 26],
    ["◉", "Başvurular", hesaplarResmi, 40, 25],
    ["♡", "Senin için", islemlerResmi, 30, 25]
  ];

  const altGezinme = (
    <View style={{
      flexDirection: "row",
      backgroundColor: "#FFFFFF",
      borderTopWidth: 1,
      borderColor: "#EDEEF1",
      paddingVertical: 9
    }}>
      {gezinme.map(([simge, baslik, resim, genislik, yukseklik]) => (
        <TouchableOpacity
          key={baslik}
          onPress={() => {
            setSekme(baslik);

            git(
              baslik === "Ana sayfa"
                ? "home"
                : baslik === "Transferler"
                ? "transfer"
                : baslik === "Başvurular"
                ? "gameEntry"
                : "transactions"
            );
          }}
          style={{
            flex: 1,
            alignItems: "center"
          }}
        >
          {resim ? (
            <Image
  source={resim}
  resizeMode="contain"
  style={{
    width: genislik,
    height: yukseklik,
    tintColor: sayfa === "home" && baslik === "Ana sayfa"
      ? "#DC0004"
      : "#808691"
  }}
/>
          ) : (
            <Text style={{
              fontSize: 23,
              color: sekme === baslik ? KIRMIZI : GRI
            }}>
              {simge}
            </Text>
          )}

          <Text style={{
            fontSize: 10,
            color: sayfa === "transactions" ? GRI : sekme === baslik ? KIRMIZI : GRI,
            marginTop: 4
          }}>
            {baslik}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  // ======================================
  // GİRİŞ EKRANI
  // ======================================

  if (sayfa === "login" && sifrePaneli) {
    return sar(<SafeAreaView style={stiller.ekran}>
      <UstBaslik title="En yakın Akbank" back={() => { Keyboard.dismiss(); setSifrePaneli(false); }} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{padding:18}}>
        <View style={stiller.kart}>
          <Yazi style={{fontWeight:"700",fontSize:16}}>OYUN DEMOSU • {kullanici.ad}</Yazi>
          <Yazi style={{marginTop:12}}>Mevcut demo şifresi: {demoSifre}</Yazi>
          <Yazi style={{marginTop:16}}>Yeni 6 haneli demo şifresi</Yazi>
          <TextInput value={yeniDemoSifre} onChangeText={v => setYeniDemoSifre(v.replace(/[^0-9]/g, "").slice(0,6))} keyboardType="number-pad" maxLength={6} style={{borderWidth:1,borderColor:"#DADDE4",borderRadius:10,padding:14,marginVertical:12,fontSize:20,color:KOYU}} />
          <Dugme title={sifreKaydediliyor ? "Kaydediliyor..." : "Kaydet"} onPress={async () => {
            if (sifreKaydediliyor) return;
            if (!/^\d{6}$/.test(yeniDemoSifre)) { Alert.alert("Demo şifre", "6 rakam gir."); return; }
            setSifreKaydediliyor(true);
            try { if (await kullaniciSifreDegistir(kullanici.id,yeniDemoSifre)) { Keyboard.dismiss(); Alert.alert("Demo şifre", "Kaydedildi."); } }
            finally { setSifreKaydediliyor(false); }
          }} />
        </View>
      </ScrollView>
    </SafeAreaView>);
  }

  if (sayfa === "login" && kullaniciPaneli) {
    return sar(<SafeAreaView style={{flex: 1, backgroundColor: ARKA_PLAN}}>
      <UstBaslik title="Oyun kullanıcıları" back={() => {setKullaniciPaneli(false); setAdDuzenle(null); setYeniAd("");}} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{padding:16}}>
        <Yazi style={{color:KIRMIZI, fontWeight:"700", marginBottom:12}}>OYUN DEMOSU • Yerel profiller</Yazi>
        <View style={stiller.kart}>
          <Yazi style={{fontWeight:"700", marginBottom:10}}>{adDuzenle ? "Profil adını düzenle" : "Yeni kullanıcı"}</Yazi>
          <TextInput value={yeniAd} onChangeText={setYeniAd} placeholder="Ad soyad" style={{borderWidth:1,borderColor:"#DADCE1",borderRadius:9,padding:12,marginBottom:10}} />
          <Dugme title={adDuzenle ? "Adı kaydet" : "Kullanıcı ekle"} onPress={async () => {
            if (!yeniAd.trim()) return Alert.alert("Profil", "Ad soyad girin.");
            const ok = adDuzenle ? await kullaniciAdDegistir(adDuzenle, yeniAd.trim()) : await kullaniciEkle(yeniAd.trim());
            if (ok) {setYeniAd("");setAdDuzenle(null);}
          }} />
          {adDuzenle && <TouchableOpacity onPress={() => {setAdDuzenle(null);setYeniAd("");}} style={{padding:12}}><Yazi>İptal</Yazi></TouchableOpacity>}
        </View>
        {kullanicilar.map(k => <View key={k.id} style={stiller.kart}>
          <Yazi style={{fontSize:17,fontWeight:"700"}}>{k.ad}{k.id === kullanici.id ? " • Aktif" : ""}</Yazi>
          <View style={{flexDirection:"row",alignItems:"center",gap:18,marginTop:12}}>
            <TouchableOpacity onPress={async () => {if (await kullaniciSec(k.id)) setKullaniciPaneli(false);}}><Yazi style={{color:KIRMIZI,fontWeight:"700"}}>Seç</Yazi></TouchableOpacity>
            <TouchableOpacity onPress={() => {setAdDuzenle(k.id);setYeniAd(k.ad);}}><Yazi>Düzenle</Yazi></TouchableOpacity>
            {k.id !== kullanici.id && <TouchableOpacity onPress={() => Alert.alert("Profili sil", k.ad + " ve yerel oyun kayıtları silinsin mi?", [{text:"İptal",style:"cancel"},{text:"Sil",style:"destructive",onPress:() => kullaniciSil(k.id)}])}><Yazi style={{color:KIRMIZI}}>× Sil</Yazi></TouchableOpacity>}
          </View>
        </View>)}
      </ScrollView>
    </SafeAreaView>);
  }

  if (sayfa === "login") {
    return sar(
      <View style={{
        flex: 1,
        backgroundColor: KIRMIZI
      }}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor="#FFFFFF"
        />

        {/* ÜST GÜVENLİ ALAN BEYAZ */}
        <SafeAreaView
          edges={["top"]}
          style={{
            flex: 1,
            backgroundColor: "#FFFFFF"
          }}
        >
          <View style={{
            flex: 1,
            backgroundColor: "#FFFFFF"
          }}>

            {/* BİREYSEL / KURUMSAL */}
            <View style={{
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              paddingTop: 40,
              gap: 76
            }}>
              {["Bireysel", "Kurumsal"].map(baslik => (
                <TouchableOpacity
                  key={baslik}
                  onPress={() => setGirisSekmesi(baslik)}
                  style={{
                    paddingBottom: 17,
                    borderBottomWidth:
                      girisSekmesi === baslik ? 2.5 : 0,
                    borderBottomColor: KIRMIZI,
                    minWidth: 85,
                    alignItems: "center"
                  }}
                >
                  <Text style={{
                    color: "#171717",
                    fontSize: 16,
                    fontWeight: "600"
                  }}>
                    {baslik}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* PROFİL VE SELAMLAMA */}
            <View style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              paddingBottom: 10
            }}>
              <View style={{
                width: 75,
                height: 75,
                borderRadius: 38,
                backgroundColor: "#E7E8ED",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 22
              }}>
                <Text style={{
                  fontSize: 23,
                  color: KIRMIZI,
                  fontWeight: "500"
                }}>
                  {basHarfler}
                </Text>

                <TouchableOpacity accessibilityLabel="Kullanıcı yönetimi" onPress={() => setKullaniciPaneli(true)} hitSlop={12} style={{
                  position: "absolute",
                  right: 0,
                  bottom: 0,
                  width: 22,
                  height: 22,
                  borderRadius: 11,
                  backgroundColor: KIRMIZI,
                  alignItems: "center",
                  justifyContent: "center"
                }}>
                  <ProfilSimgesi />
                </TouchableOpacity>
              </View>

              {/* SELAMLAMA */}
              <Text style={{
                fontSize: 43,
                lineHeight: 50,
                fontWeight: "600",
                letterSpacing: 0.3,
                textAlign: "center",
                color: "#111111",
                includeFontPadding: false
              }}>
                İyi günler{"\n"}{ilkAd}
              </Text>

              <TouchableOpacity
                onPress={() => setKullaniciPaneli(true)}
                style={{
                  marginTop: 26,
                  marginBottom: 24
                }}
              >
                <Text style={{
                  color: KIRMIZI,
                  fontSize: 14,
                  fontWeight: "600"
                }}>
                  Yoksa {ilkAd} değil misin?
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={ilkGiriseBas}
                disabled={ilkGirisBekliyor}
                style={{
                  width: "65%",
                  maxWidth: 300,
                  height: 55,
                  borderRadius: 30,
                  backgroundColor: KIRMIZI,
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                {ilkGirisBekliyor ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={{
                    color: "#FFFFFF",
                    fontWeight: "700",
                    fontSize: 16
                  }}>
                    Giriş
                  </Text>
                )}
              </TouchableOpacity>
            </View>

            {/* BİLDİRİM ZİLİ */}
            <View style={{
              height: 160,
              alignItems: "center",
              justifyContent: "flex-start",
              paddingTop: 8
            }}>
              <TouchableOpacity
                onPress={() =>
                  Alert.alert(
                    "Bildirimler",
                    "Henüz oyun bildirimin bulunmuyor."
                  )
                }
                style={{
                  width: 70,
                  height: 70,
                  alignItems: "center",
                  justifyContent: "center",
                  transform: [{ translateY: -30 }]
                }}
              >
                <Image
                  source={require("./assets/zil.png")}
                  resizeMode="contain"
                  style={{
                    width: 55,
                    height: 55
                  }}
                />
              </TouchableOpacity>
            </View>

            {/* ALT KIRMIZI MENÜ */}
            <View style={{
              height: 130,
              backgroundColor: KIRMIZI,
              flexDirection: "row",
              alignItems: "flex-start",
              justifyContent: "space-around",
              paddingTop: 18
            }}>
              <TouchableOpacity
                onPress={ilkGiriseBas}
                style={{
                  width: "25%",
                  alignItems: "center"
                }}
              >
                {/* YENİ FAST PNG SİMGESİ */}
                <Image
                  source={require("./assets/fast.png")}
                  resizeMode="contain"
                  fadeDuration={0}
                  style={{
                    width: 54,
                    height: 54
                  }}
                />

                <Text style={{
                  color: "#FFFFFF",
                  fontSize: 10,
                  textAlign: "center",
                  marginTop: 9
                }}>
                  FAST{"\n"}İşlemleri
                </Text>
              </TouchableOpacity>

              {[
                [
                  require("./assets/qr-islemleri.png"),
                  "QR",
                  "İşlemleri"
                ],
                [
                  require("./assets/fiyatlar-oranlar.png"),
                  "Fiyatlar ve",
                  "Oranlar"
                ],
                [
                  require("./assets/en-yakin-akbank.png"),
                  "En yakın",
                  "Akbank"
                ]
              ].map(([resim, birinci, ikinci], index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => {
  if (index === 0) {
    Alert.prompt(
      "Oyun kuru düzenle",
      "Yeni USD değerini giriniz.",
      [
        {
          text: "İptal",
          style: "cancel"
        },
        {
          text: "Kaydet",
          onPress: (deger) => {
            if (deger && /^\d+([,.]\d+)?$/.test(deger.trim())) {
              setDolarKuru(deger.trim().replace(".", ","));
            }
          }
        }
      ],
      "plain-text",
      dolarKuru,
      "decimal-pad"
    );
  } else if (index === 2) {
    setYeniDemoSifre(demoSifre);
    setSifrePaneli(true);
  } else {
    Alert.alert("Oyun Demo", "Bu hızlı işlem henüz aktif değil.");
  }
}}
                  style={{
                    width: "25%",
                    alignItems: "center"
                  }}
                >
                  <Image
                    source={resim}
                    resizeMode="contain"
                    fadeDuration={0}
                    style={{
                      width: 54,
                      height: 54
                    }}
                  />

                  <Text style={{
                    color: "#FFFFFF",
                    fontSize: 10,
                    textAlign: "center",
                    marginTop: 9
                  }}>
                    {birinci}{"\n"}{ikinci}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </SafeAreaView>

        {/* ALT KIRMIZI ALAN */}
        <View style={{
          backgroundColor: KIRMIZI,
          height: 6 + guvenliAlan.bottom,
          alignItems: "center",
          justifyContent: "flex-start",
          paddingTop: 10
        }}>
          {/* DOLAR KURU - TAM ORTA */}
          <Text style={{
            color: "#FFFFFF",
            fontSize: 10,
            fontWeight: "300",
            textAlign: "center",
            width: "100%"
          }}>
            1 USD = {dolarKuru} TL
          </Text>
        </View>
      </View>
    );
  }

  // ======================================
  // ŞİFRE EKRANI
  // ======================================

  if (sayfa === "pin") {
    return sar(
      <SafeAreaView
        edges={["top", "bottom"]}
        style={{
          flex: 1,
          backgroundColor: "#FFFFFF"
        }}
      >
        <StatusBar
          barStyle="dark-content"
          backgroundColor="#FFFFFF"
        />

        <View
          style={{
            flex: 1,
            backgroundColor: "#FFFFFF"
          }}
        >
          {/* ÜST BAŞLIK */}
          <View
            style={{
              height: 58,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingHorizontal: 23
            }}
          >
            {/* SOL ÜST ÇIKIŞ SİMGESİ */}
            <TouchableOpacity
              onPress={() => {
                Keyboard.dismiss();
                setKlavyeAcik(false);
                setSifre("");
                git("login");
              }}
              style={{
                width: 44,
                height: 44,
                alignItems: "flex-start",
                justifyContent: "center"
              }}
            >
              <Image
                source={require("./assets/cıkıs-sifre.png")}
                resizeMode="contain"
                style={{
                  width: 28,
                  height: 28
                }}
              />
            </TouchableOpacity>

            {/* GİRİŞ BAŞLIĞI */}
            <Text
              style={{
                fontSize: 19,
                fontWeight: "600",
                color: "#111111"
              }}
            >
              Giriş
            </Text>

            {/* SAĞ ÜST SORU İŞARETİ */}
            <TouchableOpacity
              onPress={() => {
                Keyboard.dismiss();
                Alert.alert(
                  "Yardım",
                  "Bu ekran oyun demosuna aittir."
                );
              }}
              style={{
                width: 44,
                height: 44,
                alignItems: "flex-end",
                justifyContent: "center"
              }}
            >
              <Image
                source={require("./assets/soru-isareti-sifre.png")}
                resizeMode="contain"
                style={{
                  width: 28,
                  height: 28
                }}
              />
            </TouchableOpacity>
          </View>

          {/* BOŞ ALANA BASINCA KLAVYE KAPANIR */}
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => Keyboard.dismiss()}
            style={{
              flex: 1,
              alignItems: "center"
            }}
          >
            {/* ŞİFRE NOKTALARI */}
            <TouchableOpacity
              activeOpacity={1}
              onPress={() => {
                sifreGirdisi.current?.focus();
              }}
              style={{
                flexDirection: "row",
                marginTop: "29%",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              {Array.from({ length: 6 }, (_, i) => (
                <View
                  key={i}
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 11,
                    backgroundColor:
                      i < sifre.length
                        ? KIRMIZI
                        : "#E7E8EC",
                    marginHorizontal: 13
                  }}
                />
              ))}

              {/* Noktaların altında, mevcut yerleşimi kaydırmadan göster */}
              {sifre.length === 6 && (
                <View style={{
                  position: "absolute",
                  top: 30,
                  alignSelf: "center",
                  width: 58,
                  height: 58,
                  alignItems: "center",
                  justifyContent: "center"
                }}>
                  <ActivityIndicator
                    size="small"
                    color="#B8BDC5"
                    style={{ transform: [{ scale: 1.5 }] }}
                  />
                </View>
              )}
            </TouchableOpacity>

            {/* GİZLİ ŞİFRE GİRİŞ ALANI */}
            <TextInput
              ref={sifreGirdisi}
              value={sifre}
              onChangeText={metin => {
                const temizMetin = metin
                  .replace(/[^0-9]/g, "")
                  .slice(0, 6);

                setSifre(temizMetin);
              }}
              keyboardType="number-pad"
              maxLength={6}
              caretHidden={true}
              contextMenuHidden={true}
              onFocus={() => setKlavyeAcik(true)}
              onBlur={() => setKlavyeAcik(false)}
              inputAccessoryViewID={
                Platform.OS === "ios"
                  ? "sifreKlavyeCubugu"
                  : undefined
              }
              style={{
                position: "absolute",
                width: 1,
                height: 1,
                opacity: 0,
                top: 0,
                left: 0
              }}
            />

            {/* ŞİFREMİ UNUTTUM */}
            <TouchableOpacity
              onPress={() => {
                Keyboard.dismiss();
                Alert.alert(
                  "Şifreni mi unuttun?",
                  "Demo şifre: " + demoSifre
                );
              }}
              style={{
                marginTop: 94
              }}
            >
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: "600",
                  color: KIRMIZI
                }}
              >
                Şifreni mi unuttun?
              </Text>
            </TouchableOpacity>
          </TouchableOpacity>

          {/* KLAVYE KAPALIYKEN GİRİŞ BUTONU */}
          {!klavyeAcik && (
            <TouchableOpacity
              disabled={sifre.length !== 6}
              onPress={() => {
                if (sifre.length === 6) {
                  Keyboard.dismiss();
                }
              }}
              style={{
                height: 61,
                marginHorizontal: 22,
                marginBottom: 46,
                borderRadius: 32,
                backgroundColor:
                  sifre.length === 6
                    ? KIRMIZI
                    : "#F79598",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              <Text
                style={{
                  color: "#FFFFFF",
                  fontSize: 17,
                  fontWeight: "600"
                }}
              >
                Giriş
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* iPHONE KLAVYE ÜSTÜ BİTTİ BUTONU */}
        {Platform.OS === "ios" && (
          <InputAccessoryView nativeID="sifreKlavyeCubugu">
            <View
              style={{
                height: 44,
                backgroundColor: "#F5F5F7",
                flexDirection: "row",
                justifyContent: "flex-end",
                alignItems: "center",
                paddingHorizontal: 20
              }}
            >
              <TouchableOpacity
                onPress={() => Keyboard.dismiss()}
              >
                <Text
                  style={{
                    color: KIRMIZI,
                    fontSize: 17,
                    fontWeight: "500"
                  }}
                >
                  Bitti
                </Text>
              </TouchableOpacity>
            </View>
          </InputAccessoryView>
        )}
      </SafeAreaView>
    );
  }

  // ======================================
  // ANA UYGULAMA
  // ======================================

  return sar(
  <SafeAreaView
    edges={["top", "bottom"]}
    style={stiller.ekran}
  >
    <View
  style={{
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: guvenliAlan.top,
    backgroundColor: sayfa === "home" ? UST_KIRMIZI : KIRMIZI
  }}
/>
      <StatusBar
        barStyle="light-content"
        backgroundColor={sayfa === "home" ? UST_KIRMIZI : KIRMIZI}
      />

      {/* ANA SAYFA */}
      {sayfa === "home" && (
        <>
          <View style={{
            backgroundColor: KIRMIZI,
            paddingHorizontal: 18,
            paddingTop: 14,
            paddingBottom: 30
          }}>
            <View pointerEvents="none" style={{position:"absolute", top:0, left:0, right:0, height:65, backgroundColor:UST_KIRMIZI}} />
            <View style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center"
            }}>
              <View style={{
                flexDirection: "row",
                alignItems: "center",
                flex: 1
              }}>

                <Image
                  source={require("./assets/sol-ust-simge.png")}
                  resizeMode="contain"
                  style={{ width: 38, height: 38, marginRight: 11 }}
                />

                <View style={{ flex: 1 }}>
                  <Text style={{
                    color: "#FFFFFF",
                    fontSize: 12
                  }}>
                    İyi akşamlar, {ilkAd}
                  </Text>

                  <Text style={{
                    color: "#FFFFFF",
                    fontSize: 15,
                    fontWeight: "700",
                    marginTop: 3
                  }}>
                    Ben Akbank Asistan! <Text style={{fontSize:11,fontWeight:"700",color:"#FFFFFF"}}></Text>
                  </Text>

                  
                </View>
              </View>

              <TouchableOpacity
                onPress={() =>
                  Alert.alert("Bildirimler", "Henüz bildirimin yok.")
                }
                style={{ padding: 8 }}
              >
                <Image
  source={require("./assets/bildirim-zili.png")}
  resizeMode="contain"
  style={{
    width: 35,
    height: 35
  }}
/>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => git("settings")}
                style={{
                  width: 35,
                  height: 35,
                  borderRadius: 19,
                  borderWidth: 1,
                  borderColor: "#FFFFFF",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                <ProfilSimgesi />
              </TouchableOpacity>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginTop: 23 }}
            >
              {[
                "Genel bakış",
                "Hesaplar",
                "Kartlar",
                "Yatırımlar",
                "Krediler"
              ].map(baslik => (
                <TouchableOpacity
                  key={baslik}
                  onPress={() =>
                    baslik === "Hesaplar"
                      ? git("accounts")
                      : baslik === "Genel bakış"
                      ? null
                      : Alert.alert(
                          baslik,
                          "Bu oyun bölümü yakında eklenecek."
                        )
                  }
                  style={{
                    paddingHorizontal: 11,
                    paddingVertical: 8,
                    backgroundColor:
                      baslik === "Genel bakış"
                        ? "#FFFFFF25"
                        : "transparent",
                    borderRadius: 15
                  }}
                >
                  <Text style={{
                    color: "#FFFFFF",
                    fontSize: 12,
                    fontWeight:
                      baslik === "Genel bakış"
                        ? "700"
                        : "400"
                  }}>
                    {baslik}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={{
              height: 174,
              justifyContent: "center"
            }}>
              <Text style={{
                color: "#FFFFFF",
                fontSize: 23,
                lineHeight: 27,
                fontWeight: "800",
                maxWidth: 310
              }}>
                Seyahatinin tüm{ "\n" }işlemlerini kolayca yönet
              </Text>

              <Text style={{ fontSize: 23, marginTop: 1 }}>✈️</Text>

              <View style={{
                flexDirection: "row",
                alignItems: "center",
                marginTop: 18,
                gap: 6
              }}>
                <TextInput
                  placeholder="Haydi bakalım"
                  placeholderTextColor="#FFFFFF"
                  style={{
                    color: "#FFFFFF",
                    borderWidth: 2,
                    borderColor: "#FFFFFF",
                    borderRadius: 23,
                    height: 34,
                    minWidth: 115,
                    paddingHorizontal: 14,
                    paddingVertical: 0,
                    fontSize: 14,
                    fontWeight: "700"
                  }}
                />
                <TouchableOpacity
                  onPress={() => Alert.alert("Oyun Demo", "Bu özellik yakında eklenecek.")}
                  style={{
                    width: 31,
                    height: 31,
                    alignItems: "center",
                    justifyContent: "center"
                  }}
                >
                  <Image
                    source={require("./assets/ok_simgesi.png")}
                    resizeMode="contain"
                    style={{ width: 37, height: 37 }}
                  />
                </TouchableOpacity>
              </View>

              <View style={{ flexDirection: "row", alignItems: "center", marginTop: 14, gap: 4 }}>
                <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: "#FFFFFF90" }} />
                <View style={{ width: 26, height: 4, borderRadius: 2, backgroundColor: "#B5D8FF" }} />
                <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: "#FFFFFF90" }} />
              </View>
            </View>
          </View>

            {/* ANA SAYFA ARAMA ÇUBUĞU - RESİM DEĞİL KOD */}
          <View style={{
            flexDirection: "row",
            alignItems: "center",
            height: 40,
            borderRadius: 22,
            backgroundColor: "#f9fafc",
            paddingHorizontal: 19,
            marginTop: -20,
            marginHorizontal: 18,
            zIndex: 5,
            marginBottom: 0
          }}>
            <View style={{ width: 22, height: 22, marginRight: 10 }}>
              <View style={{ position: "absolute", top: 2, left: 5, width: 15, height: 15, borderRadius: 8, borderWidth: 1.5, borderColor: "#747B87" }} />
              <View style={{ position: "absolute", top: 15, left: 0, width: 9, height: 1.5, borderRadius: 1, backgroundColor: "#747B87", transform: [{ rotate: "-45deg" }] }} />
            </View>
            <TextInput
              placeholder="Ara"
              placeholderTextColor="#858A95"
              returnKeyType="search"
              style={{ flex: 1, color: "#353A43", fontSize: 12, paddingVertical: 0 }}
            />
          </View>

          <ScrollView contentContainerStyle={{
            padding: 16,
            paddingBottom: 28
          }}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
            >
              <TouchableOpacity
disabled={hareketYukleniyor}
onPress={() => {
  setHareketYukleniyor(true);

  setTimeout(() => {
    setHareketYukleniyor(false);
    git("transactions");
  }, 1500);
}}
                style={[stiller.kart, {
                  width: 219, marginRight: 12, minHeight: 170,
                  padding: 20, borderRadius: 12, borderWidth: 2,
                  borderColor: "#E3E5EB"
                }]}
              >
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <View style={{ width: 30, height: 30, backgroundColor: "transparent", alignItems: "center", justifyContent: "center", marginRight: 9 }}>
<Image
  source={require("./assets/ak-simge.png")}
  resizeMode="contain"
  style={{
  width: 26,
  height: 28,
  marginRight: 4,
  transform: [{ scale: 1.37 }]
}}
/>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Yazi style={{ fontSize: 13, fontWeight: "500" }}>{hesapAyar.baslik}</Yazi>
                    <Yazi style={{ fontSize: 11, color: GRI, marginTop: 3 }}>{hesapAyar.numara}</Yazi>
                  </View>
                  <TouchableOpacity onPress={() => git("accounts")} style={{ width: 29, height: 29, borderRadius: 7, borderWidth: 1, borderColor: "#DADDE4", alignItems: "center", justifyContent: "center" }}>
                    <Yazi style={{ fontSize: 19, lineHeight: 23 }}>⋯</Yazi>
                  </TouchableOpacity>
                </View>
                <View style={{ height: 1, backgroundColor: "#E1E3E9", marginTop: 15, marginBottom: 17 }} />
                <Yazi style={{ fontSize: 13, fontWeight: "500" }}>Kullanılabilir bakiye</Yazi>
                <Yazi style={{ fontSize: 25, fontWeight: "500", marginTop: 5 }}>
                  {paraYaz(bakiye).split(",")[0]}<Text style={{ fontSize: 16, color: GRI }}>,{paraYaz(bakiye).split(",")[1]}</Text>
                </Yazi>
                <Yazi style={{ fontSize: 11, color: GRI, marginTop: 3 }}>Arti Para limiti: {paraYaz(Number(hesapAyar.arti))}</Yazi>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => git("accounts")}
                style={[stiller.kart, {
                  width: 219, minHeight: 170,
                  padding: 20, borderRadius: 12, borderWidth: 1,
                  borderColor: "#E3E5EB"
                }]}
              >
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Image
  source={require("./assets/axes-simge.png")}
  resizeMode="contain"
  style={{
  width: 28,
  height: 28,
  marginRight: 13,
  transform: [{ scale: 1.37 }]
}}
/>
                  <View style={{ flex: 1 }}>
                    <Yazi style={{ fontSize: 13, fontWeight: "500" }}>Axess Gold M...</Yazi>
                    <Yazi style={{ fontSize: 11, color: GRI, marginTop: 3 }}>**** 1256</Yazi>
                  </View>
                </View>
                <View style={{ height: 1, backgroundColor: "#E1E3E9", marginTop: 15, marginBottom: 17 }} />
                <Yazi style={{ fontSize: 13, fontWeight: "500" }}>Kullanılabilir limit</Yazi>
                <Yazi style={{ fontSize: 23, fontWeight: "500", marginTop: 5 }}>
                  {paraYaz(2000).split(",")[0]}<Text style={{ fontSize: 16, color: GRI }}>,{paraYaz(2000).split(",")[1]}</Text>
                </Yazi>
                <Yazi style={{ fontSize: 11, color: GRI, marginTop: 3 }}>Mastercard</Yazi>
              </TouchableOpacity>
            </ScrollView>

            <TouchableOpacity onPress={() => git("transactions")} accessibilityLabel="Son işlemleri aç" style={{
              flexDirection: "row", alignItems: "center", justifyContent: "space-between",
              paddingHorizontal: 15, minHeight: 60, marginBottom: 22, marginTop: 8,
              borderWidth: 1, borderColor: "#DADCE2", borderRadius: 11, backgroundColor: "#F5F5F7"
            }}>
              <Yazi style={{ fontSize: 15, fontWeight: "600", color: KOYU }}>Son işlemler</Yazi>
              <Yazi style={{ fontSize: 27, fontWeight: "300", color: KOYU }}>+</Yazi>
            </TouchableOpacity>

            <View style={{ backgroundColor: "#FFFFFF", borderRadius: 12, borderWidth: 1, borderColor: "#E5E6EA", marginBottom: 12, overflow: "hidden" }}>
              <View style={{ paddingHorizontal: 18, paddingTop: 14, paddingBottom: 18 }}>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Yazi style={{ fontSize: 15, fontWeight: "600" }}>Yatırımlarım</Yazi>
                  <Image source={require("./assets/goz-kapali.png")} resizeMode="contain" style={{ marginLeft: 2, width: 30, height: 30 }} />
                  <View style={{ flex: 1 }} />
                  <TouchableOpacity onPress={() => Alert.alert("Oyun Demo", "Yatırım seçenekleri simülasyondur.")} style={{ width: 30, height: 30, borderWidth: 1, borderColor: "#E8E9ED", borderRadius: 8, alignItems: "center", justifyContent: "center" }}>
                    <Yazi style={{ fontSize: 19, color: KOYU }}>⋯</Yazi>
                  </TouchableOpacity>
                </View>
                <Yazi style={{ fontSize: 17, color: KOYU, marginTop: 8, fontWeight: "600" }}>***,<Text style={{ color: GRI, fontWeight: "400" }}>** TL</Text></Yazi>
                <Yazi style={{ color: GRI, fontSize: 10, marginTop: 5 }}>Oyun demo</Yazi>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ borderTopWidth: 1, borderTopColor: "#E5E6EA" }}>
                {[[require("./assets/hisse-senetleri.png"), "Hisse Senetleri", 175], [require("./assets/fonlar.png"), "Fonlar", 112], [require("./assets/anlik-doviz.png"), "Anlık Döviz", 145]].map(([simge, baslik, genislik], index) => (
                  <TouchableOpacity key={baslik} onPress={() => Alert.alert("Oyun Demo", baslik + " simülasyonu")} style={{ width: genislik, minHeight: 59, flexDirection: "row", alignItems: "center", paddingHorizontal: 16, borderRightWidth: index === 2 ? 0 : 1, borderRightColor: "#E5E6EA" }}>
                    <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: "#F8F5F6", alignItems: "center", justifyContent: "center", marginRight: 8 }}>
                      <Image source={simge} resizeMode="contain" style={{ width: 24, height: 24 }} />
                    </View>
                    <Yazi style={{ fontSize: 13, fontWeight: "600" }}>{baslik}</Yazi>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <View style={[
              stiller.kart,
              { backgroundColor: "#FFE7EB" }
            ]}>
              <Yazi style={{
                fontWeight: "800",
                color: KIRMIZI
              }}>
                Oyun kampanyaları
              </Yazi>

              <Yazi style={{ marginTop: 7 }}>
                Görevleri tamamla, sanal ödüller kazan.
              </Yazi>
            </View>
          </ScrollView>
        </>
      )}
{hareketYukleniyor && (
  <View style={{
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent"
  }}>
    <ActivityIndicator
      size="small"
      color="#B8BDC5"
      style={{ transform: [{ scale: 1.5 }] }}
    />
  </View>
)}3
      {/* HESAPLAR */}
      {sayfa === "accounts" && (
        <>
          <UstBaslik
            title="Hesaplarım"
            back={geri}
          />

          <ScrollView contentContainerStyle={{
            padding: 16
          }}>
            <View style={stiller.kart}>
              <Yazi style={stiller.soluk}>
                Toplam oyun varlığı
              </Yazi>

              <Yazi style={{
                fontSize: 29,
                fontWeight: "900",
                marginTop: 6
              }}>
                {paraYaz(bakiye)}
              </Yazi>
            </View>

            <TouchableOpacity
              style={stiller.kart}
              onPress={() => git("transactions")}
            >
              <Yazi style={{
                fontWeight: "800",
                fontSize: 17
              }}>
                🔴 {hesapAyar.baslik}
              </Yazi>

              <Yazi style={[
                stiller.soluk,
                { marginTop: 9 }
              ]}>
                Vadesiz TL • Oyun hesabı
              </Yazi>

              <Yazi style={{
                fontSize: 25,
                fontWeight: "800",
                marginTop: 19
              }}>
                {paraYaz(bakiye)}
              </Yazi>

              <Yazi style={[
                stiller.soluk,
                { marginTop: 8 }
              ]}>
                Sanal hesap no: 0001
              </Yazi>

              <Yazi style={{
                color: KIRMIZI,
                marginTop: 15,
                fontWeight: "700"
              }}>
                Hesap hareketlerini gör →
              </Yazi>
            </TouchableOpacity>

            <View style={stiller.kart}>
              <Yazi style={{ fontWeight: "800" }}>
                🟡 Zannat Gold
              </Yazi>

              <Yazi style={[
                stiller.soluk,
                { marginTop: 8 }
              ]}>
                Demo kart • 1234
              </Yazi>

              <Yazi style={{
                fontSize: 24,
                fontWeight: "800",
                marginTop: 16
              }}>
                {paraYaz(2000)}
              </Yazi>
            </View>
          </ScrollView>
        </>
      )}

      {sayfa === "gameAccountSettings" && <>
        <UstBaslik title="Sanal oyun hesabı ayarları" back={() => git("transactions", true)} />
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{padding:16}}>
          <Yazi style={{color:KIRMIZI,fontWeight:"700",marginBottom:16}}></Yazi>
          {[["numara","hesap numarası"],["baslik","Hesap başlığı"],["sanal","İban"],["bakiye","bakiyesi"],["arti","Oyun kredi limiti"],["kalan","Kalan oyun kredi limiti"],["taksit","Kalan taksitli oyun limiti"],["kart","Oyun kartı son dört hanesi"],["puan","Oyun bonusu"]].map(([k,ad]) => <View key={k} style={{marginBottom:12}}><Yazi style={{marginBottom:5}}>{ad}</Yazi><TextInput value={String(ayarForm[k] ?? "")} onChangeText={v=>setAyarForm(eski=>({...eski,[k]:v}))} style={{backgroundColor:"white",borderWidth:1,borderColor:"#DADCE1",borderRadius:8,padding:12}} /></View>)}
          <Dugme title="Oyun ayarlarını kaydet" onPress={()=>{
            const f={...ayarForm};
            for(const k of ["bakiye","arti","kalan","taksit","puan"]){const t=String(f[k]??"").trim(); const n=Number(t.includes(",")?t.replace(/\./g,"").replace(",","."):t); if(!t || !Number.isFinite(n) || n<0){Alert.alert("Geçersiz oyun değeri",k);return;} f[k]=Math.round(n*100)/100;}
            if(!/^\d{4}$/.test(f.kart)||![f.numara,f.baslik,f.sanal].every(v=>v.trim())){Alert.alert("Eksik oyun bilgisi","Hesap alanlarını ve dört haneli oyun kartını kontrol edin.");return;}
            const {bakiye:yeniBakiye,...ayar}=f; setHesapAyar(ayar); setBakiye(yeniBakiye); Keyboard.dismiss(); git("transactions");
          }} />
        </ScrollView>
      </>}
      {/* HESAP HAREKETLERİ */}
      {sayfa === "transactions" && (() => {
        const tarihDegeri = tarih => tarih.split(".").map(Number).reduce((v, n, i) => v + n * [1, 100, 10000][i], 0);
        let kalan = Math.round(bakiye * 100);
        const sirali = [...hareketler].sort(oyunSirala).map(islem => {
          const satir = { ...islem, kalan: kalan / 100 };
          kalan -= Math.round(islem.amount * 100);
          return satir;
        });
        const oyunHareketAdi = i => i.oyunKaydi ? "" + (String(i.aliciAdi || "").trim() || "Alıcı belirtilmedi") + (i.kurum2?.trim() ? " - " + i.kurum2.trim() : "") + (i.kesintiTuru ? " - " + i.kesintiTuru : "") : i.name;
        const gorunen = sirali.filter(i => (filtre === "Tüm işlemler" || (filtre === "Gelen" && i.amount > 0) || (filtre === "Giden" && i.amount < 0)) && (oyunHareketAdi(i) + " " + i.other + " " + i.date).toLocaleLowerCase("tr-TR").includes(islemSorgu.toLocaleLowerCase("tr-TR")));
        const HareketYazi = fontlarHazir ? HareketFontYazi : Yazi;
        const cizgi = { height: StyleSheet.hairlineWidth, backgroundColor: "#DADCE1", marginVertical: 15 };
        return <>
          <View style={{ backgroundColor: KIRMIZI, height: 48, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 18 }}>
            <TouchableOpacity onPress={geri} style={{ width: 36 }}><Text style={{ color: "white", fontSize: 27 }}>←</Text></TouchableOpacity>
            <View style={{ alignItems: "center", justifyContent: "center" }}>
              <Text style={{ color: "white", fontSize: 18, fontFamily: fontlarHazir ? "Poppins_600SemiBold" : undefined, fontWeight: fontlarHazir ? "normal" : "600" }}>{hesapAyar.baslik}</Text>
              <Text style={{ color: "#FFFFFF", fontSize: 11, fontWeight: "800", lineHeight: 4, includeFontPadding: false }}></Text>
            </View>
            <TouchableOpacity accessibilityLabel="İşlem ara" onPress={() => { setIslemArama(!islemArama); setIslemSorgu(""); }} style={{ width: 36, alignItems: "flex-end" }}><Text style={{ color: "white", fontSize: 30 }}>⌕</Text></TouchableOpacity>
          </View>
          {islemArama && <TextInput value={islemSorgu} onChangeText={setIslemSorgu} placeholder="İşlem ara" style={{ backgroundColor: "white", padding: 12 }} />}
          <HesapKaydirma>
              <View>
                <View style={{ margin: 18, padding: 24, borderRadius: 9, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E5E6EB" }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between" }}><HareketYazi style={{ fontSize: 17 }}>VADESİZ</HareketYazi><TouchableOpacity onPress={() => {setAyarForm({...hesapAyar, bakiye:String(bakiye)}); git("gameAccountSettings");}}><HareketYazi style={{ fontSize: 20 }}>⋯</HareketYazi></TouchableOpacity></View>
                  <HareketYazi style={{ color: GRI, fontSize: 13, marginTop: 8 }}>{hesapAyar.numara} / {hesapAyar.baslik}</HareketYazi>
                  <HareketYazi style={{ color: GRI, fontSize: 13 }}>{hesapAyar.sanal}</HareketYazi>
                  <HareketYazi style={{ color: GRI, fontSize: 14, marginTop: 28 }}>Kullanılabilir bakiye</HareketYazi>
                  <HareketYazi style={{ fontSize: 26, fontWeight: "400", marginTop: 8 }}>{paraYaz(bakiye).split(",")[0]}<Text style={{ fontSize: 14, fontFamily: fontlarHazir ? "Poppins_400Regular" : undefined }}>,{paraYaz(bakiye).split(",")[1]}</Text></HareketYazi>
                  <HareketYazi style={{ fontSize: 13, color: GRI, marginTop: 8 }}>Artı Para limiti: {paraYaz(Number(hesapAyar.arti))}</HareketYazi>
                  <View style={cizgi} />
                  {[["Kalan Artı Para limiti:", paraYaz(Number(hesapAyar.kalan))], ["Kalan Taksitli Artı Para limiti:", paraYaz(Number(hesapAyar.taksit))]].map(([ad,deger]) => <View key={ad} style={{ flexDirection: "row", justifyContent: "space-between", marginVertical: 6 }}><HareketYazi style={{ fontSize: 12, color: GRI }}>{ad}</HareketYazi><HareketYazi style={{
  fontSize: 13,
  fontWeight: "normal",
  color: "#808691"
}}>{deger}</HareketYazi></View>)}
                  <View style={cizgi} />
                  {[["Akbank Kart", "•••• " + hesapAyar.kart], ["Güncel Chip-para:", paraYaz(Number(String(hesapAyar.puan).replace(",",".")))]].map(([ad,deger]) => <View key={ad} style={{ flexDirection: "row", justifyContent: "space-between", marginVertical: 6 }}><View style={{ flexDirection: "row", alignItems: "center" }}>
  {ad === "Akbank Kart" ? (
    <Image
      source={require("./assets/kart-simge.png")}
      resizeMode="contain"
      style={{
        width: 12,
        height: 12,
        marginRight: 8,
        transform: [{ scale: 2.1 }]
      }}
    />
  ) : (
    <Image
      source={require("./assets/chip-para-simge.png")}
      resizeMode="contain"
      style={{
        width: 12,
        height: 12,
        marginRight: 8,
        transform: [{ scale: 2.1 }]
      }}
    />
  )}
  <HareketYazi style={{ fontSize: 13, color: GRI }}>
    {ad}
  </HareketYazi>
</View><HareketYazi style={{ fontSize: 13, fontWeight: "normal", color: "#808691" }}>{deger}</HareketYazi></View>)}
                </View>
              </View>
              <View style={{ backgroundColor: "#FAFAFC" }}>
                <View style={{ flexDirection: "row", paddingHorizontal: 10 }}>
                  {["Tüm işlemler", "Gelen", "Giden", "Alışveriş"].map(ad => <TouchableOpacity key={ad} disabled={ad === "Alışveriş"} onPress={() => setFiltre(ad)} style={{ flex: 1, alignItems: "center", paddingTop: 7, paddingBottom: 3 }}><HareketYazi style={{ fontSize: 14, fontWeight: "500", color: filtre === ad ? KOYU : GRI }}>{ad}</HareketYazi><View style={{ height: 2, marginTop: 7, width: ad === "Tüm işlemler" ? 91 : 40, backgroundColor: filtre === ad ? KIRMIZI : "transparent" }} /></TouchableOpacity>)}
                </View>
              </View>
              <View style={{ paddingHorizontal: 18 }}>
                {gorunen.map(islem => <View key={islem.id} style={{ borderBottomWidth: StyleSheet.hairlineWidth, borderColor: "#DADCE1", paddingVertical: 16 }}>
                  <TouchableOpacity onPress={() => { setSeciliIslem(islem); git("receipt"); }} style={{ flexDirection: "row", alignItems: "flex-start", gap: 8 }}>
                    <View style={{ flex: 1 }}><Text numberOfLines={1} ellipsizeMode="tail" style={{ color: KOYU, fontSize: 13, fontFamily: fontlarHazir ? "Poppins_500Medium" : undefined }}>{(islem.monopolyKart || "Oyun kartı belirtilmedi") +
  (islem.kurum2?.trim() ? " - " + islem.kurum2.trim() : "") +
  (islem.kesintiTuru === "Komisyon" ? " - Komisyon" :
   islem.kesintiTuru === "Vergi" ? " - Vergi (BSMV)" : "")}</Text><HareketYazi style={{ color: GRI, fontSize: 12, marginTop: 7 }}>{islem.date}{islem.saat ? " • " + islem.saat : ""}</HareketYazi></View>
                    <View style={{ alignItems: "flex-end" }}><HareketYazi style={{ color: islem.amount < 0 ? KIRMIZI : KOYU, fontSize: 14, fontWeight: "500" }}>{paraYaz(islem.amount)}</HareketYazi><HareketYazi style={{ color: GRI, fontSize: 12, marginTop: 7 }}>{paraYaz(islem.kalan)}</HareketYazi></View>
                  </TouchableOpacity>
                  {islem.amount < 0 && !islem.kesintiTuru && <TouchableOpacity onPress={() => { setAlici(islem.other); setTutar(String(Math.abs(islem.amount)).replace(".", ",")); setAciklama(islem.name); git("transfer"); }} style={{ alignSelf: "flex-start", borderWidth: 2, borderColor: "#A5A8AF", borderRadius: 20, paddingHorizontal: 17, paddingVertical: 7, marginTop: 12 }}><HareketYazi style={{ fontSize: 12 }}>Tekrarla</HareketYazi></TouchableOpacity>}
                </View>)}
                {!gorunen.length && <HareketYazi style={{ color: GRI, textAlign: "center", padding: 24 }}>İşlem bulunamadı.</HareketYazi>}
              </View>
          </HesapKaydirma>
        </>;
      })()}

      {/* OYUN İŞLEMİ EKLEME PANELİ */}
      {sayfa === "gameEntry" && <>
        <UstBaslik title={duzenlenenId !== null ? "Oyun işlemini düzenle" : "Oyun işlemi ekle"} back={() => git("transactions", true)} right={<TouchableOpacity accessibilityLabel="Oyun senaryoları" onPress={() => { Keyboard.dismiss(); git("gameScenarios"); }} style={{padding: 8}}><Text style={{color: "white", fontSize: 25}}>⚙</Text></TouchableOpacity>} />
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <ScrollView ref={panelRef} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 18 }}>
            <Yazi style={{ color: KIRMIZI, fontWeight: "700", marginBottom: 12 }}>OYUN DEMOSU — Gerçek banka işlemi değildir.</Yazi>
            {duzenlenenId !== null && <Yazi style={{fontWeight: "700", fontSize: 17, marginBottom: 12}}>Oyun kaydını düzenle</Yazi>}
            <View style={{ flexDirection: "row", gap: 10, marginBottom: 16 }}>
              {[["in", "Gelen"], ["out", "Giden"]].map(([tip, ad]) => <TouchableOpacity key={tip} onPress={() => formDegistir("type", tip)} style={{ flex: 1, padding: 13, borderRadius: 12, borderWidth: 1, borderColor: KIRMIZI, backgroundColor: oyunFormu.type === tip ? KIRMIZI : "white", alignItems: "center" }}><Yazi style={{ color: oyunFormu.type === tip ? "white" : KIRMIZI }}>{ad}</Yazi></TouchableOpacity>)}
            </View>
            {[["name", "İşlem adı"], ["gonderen", "gönderen"], ["monopolyKart", "Monopoly kart numarası"], ["aliciAdi", "alıcı adı"], ["tutar", "tutarı"], ["kurum", "banka"], ["kurum2", "Banka 2"], ["date", "Tarih (GG.AA.YYYY)"], ["saat", "Saat (SS:DD:SS)"], ["oyunReferans", "Oyun referans numarası"], ["referans", "dekont no"], ["kanal", "işlem kanalı"]].map(([alan, ad]) => <View key={alan} style={{ marginBottom: 12 }}>
              <Yazi style={{ fontSize: 14, marginBottom: 5 }}>{ad}</Yazi>
              <TextInput value={alan === "name" ? "EFT BANKALAR ARASI HESABA HAVALE" : alan === "kanal" ? "DİREKTMOBİL" : (oyunFormu[alan] ?? "")} editable={alan !== "name" && alan !== "kanal"} onChangeText={v => formDegistir(alan, alan === "monopolyKart" ? v.slice(0, 40) : v)} placeholder={alan === "gonderen" ? "Sanal önek (örn. 6969)" : undefined} maxLength={alan === "monopolyKart" ? 40 : undefined} keyboardType={alan === "tutar" ? "decimal-pad" : "default"} style={{ backgroundColor: "white", borderWidth: 1, borderColor: "#DADCE1", borderRadius: 9, padding: 12, color: KOYU, fontSize: 15 }} />
              {alan === "gonderen" && <Yazi style={{ color: GRI, fontSize: 12, marginTop: 4 }}>Sanal hesap: {oyunFormu.gonderen.trim() ? oyunFormu.gonderen.trim().split("-")[0] + "-" : ""}{String(hesapAyar.numara).split("-").pop()}</Yazi>}
            </View>)}
            {oyunFormu.type === "out" && <View style={{marginBottom:16}}>
              <Yazi style={{fontWeight:"700",marginBottom:8}}>Oyun kesintisi</Yazi>
              {[["none","Kesintisiz"],["bir","15,96 TL + 0,80 TL"],["iki","7,97 TL + 0,40 TL"]].map(([kod,ad]) => <TouchableOpacity key={kod} onPress={() => formDegistir("kesinti",kod)} style={{padding:12,marginBottom:6,borderRadius:9,borderWidth:1,borderColor:KIRMIZI,backgroundColor:oyunFormu.kesinti === kod ? KIRMIZI : "white"}}><Yazi style={{color:oyunFormu.kesinti === kod ? "white" : KIRMIZI}}>{ad}</Yazi></TouchableOpacity>)}
            </View>}
            {oyunFormu.type === "out" && <View style={{ marginBottom: 16 }}><Dugme title={formPdf ? "Oyun PDF değiştir" : "Oyun PDF ekle"} onPress={formPdfSec} />{formPdf && <><Yazi style={{ marginTop: 8 }}>{formPdf.name}</Yazi><TouchableOpacity onPress={() => setFormPdf(null)}><Yazi style={{ color: KIRMIZI, paddingVertical: 8 }}>PDF kaldır</Yazi></TouchableOpacity></>}</View>}
            <Dugme title={duzenlenenId !== null ? "Değişiklikleri kaydet" : "Oyun işlemini kaydet"} onPress={oyunIslemiEkle} />
            {duzenlenenId !== null && <TouchableOpacity onPress={formSifirla} style={{padding: 14, alignItems: "center"}}><Yazi>İptal</Yazi></TouchableOpacity>}
            <Yazi style={{fontSize: 17, fontWeight: "700", marginTop: 26, marginBottom: 12}}>Tüm oyun işlemleri</Yazi>
            {hareketler.length === 0 && <Yazi style={{color: GRI}}>Henüz kayıt yok.</Yazi>}
            {hareketler.filter(i => !i.kesintiTuru).sort(oyunSirala).map(i => <View key={i.id} style={[stiller.kart, {flexDirection: "row", alignItems: "center", gap: 10}]}>
              <View style={{flex: 1}}><Yazi style={{fontWeight: "600"}}>{i.name}</Yazi><Yazi style={{color: GRI, fontSize: 12}}>{i.date} {i.saat}</Yazi><Yazi>{paraYaz(i.amount)}</Yazi><Yazi style={{color: KIRMIZI, fontSize: 11}}>OYUN DEMOSU</Yazi></View>
              <TouchableOpacity onPress={() => oyunDuzenle(i)} style={{padding: 8}}><Yazi style={{color: KIRMIZI, fontWeight: "600"}}>Düzenle</Yazi></TouchableOpacity>
              <TouchableOpacity accessibilityLabel="Oyun kaydını sil" onPress={() => oyunSil(i)} style={{padding: 8}}><Yazi style={{color: KIRMIZI, fontSize: 24}}>×</Yazi></TouchableOpacity>
            </View>)}
          </ScrollView>
        </KeyboardAvoidingView>
      </>}

      {sayfa === "gameScenarios" && <>
        <UstBaslik title="Oyun senaryoları" back={() => git("gameEntry", true)} />
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{padding: 18}}>
          <Yazi style={{color: KIRMIZI, fontWeight: "700", marginBottom: 12}}>OYUN DEMOSU — Gerçek banka işlemi değildir.</Yazi>
            <View style={stiller.kart}>
              <Yazi style={{fontWeight: "700", fontSize: 17, marginBottom: 10}}>Kayıtlı oyun senaryoları</Yazi>
              <TextInput value={hesapAdi} onChangeText={setHesapAdi} placeholder="Senaryo adı" style={{borderWidth: 1, borderColor: "#DADCE1", borderRadius: 9, padding: 12, marginBottom: 10}} />
              <Dugme title={aktifHesap ? "Senaryoyu güncelle" : "Senaryoyu kaydet"} onPress={hesapKaydet} />
              <Dugme title="Yeni boş senaryo" onPress={yeniHesap} style={{marginTop: 8}} />
              {hesaplar.map(h => <View key={h.id} style={{flexDirection: "row", alignItems: "center", paddingVertical: 12, gap: 10}}>
                <View style={{flex: 1}}><Yazi style={{fontWeight: "600"}}>{h.ad}{aktifHesap === h.id ? " • Aktif" : ""}</Yazi><Yazi style={{color: GRI}}>{h.hareketler.length} oyun işlemi</Yazi></View>
                <TouchableOpacity onPress={() => hesapAc(h)}><Yazi style={{color: KIRMIZI}}>Aç</Yazi></TouchableOpacity>
                <TouchableOpacity onPress={() => hesapSil(h)}><Yazi style={{color: KIRMIZI, fontSize: 24}}>×</Yazi></TouchableOpacity>
              </View>)}
            </View>
        </ScrollView>
      </>}

      {/* PARA TRANSFERİ */}
      {sayfa === "transfer" && (
        <>
          <UstBaslik
            title="Para transferi"
            back={geri}
          />

          <KeyboardAvoidingView
            behavior={
              Platform.OS === "ios"
                ? "padding"
                : undefined
            }
            style={{ flex: 1 }}
          >
            <ScrollView
              contentContainerStyle={{
                padding: 17
              }}
              keyboardShouldPersistTaps="handled"
            >
              <View style={stiller.kart}>
                <Yazi style={{
                  fontWeight: "800",
                  fontSize: 17
                }}>
                  Oyun içi para gönder
                </Yazi>

                <Yazi style={[
                  stiller.soluk,
                  {
                    marginTop: 8,
                    marginBottom: 20
                  }
                ]}>
                  Gerçek para veya banka hesabı kullanılmaz.
                </Yazi>

                <Yazi style={{
                  fontWeight: "700"
                }}>
                  Alıcı oyuncu adı
                </Yazi>

                <TextInput
                  value={alici}
                  onChangeText={setAlici}
                  placeholder="Örn. Demo Oyuncu"
                  style={{
                    borderBottomWidth: 1,
                    borderColor: "#DADDE2",
                    paddingVertical: 13,
                    marginBottom: 20,
                    color: KOYU
                  }}
                />

                <Yazi style={{
                  fontWeight: "700"
                }}>
                  Tutar (TL)
                </Yazi>

                <TextInput
                  value={tutar}
                  onChangeText={setTutar}
                  keyboardType="decimal-pad"
                  placeholder="0,00"
                  style={{
                    borderBottomWidth: 1,
                    borderColor: "#DADDE2",
                    paddingVertical: 13,
                    marginBottom: 20,
                    color: KOYU
                  }}
                />

                <Yazi style={{
                  fontWeight: "700"
                }}>
                  Açıklama
                </Yazi>

                <TextInput
                  value={aciklama}
                  onChangeText={setAciklama}
                  placeholder="İsteğe bağlı"
                  style={{
                    borderBottomWidth: 1,
                    borderColor: "#DADDE2",
                    paddingVertical: 13,
                    marginBottom: 20,
                    color: KOYU
                  }}
                />

                <Yazi style={[
                  stiller.soluk,
                  { marginBottom: 18 }
                ]}>
                  Kullanılabilir oyun bakiyesi: {paraYaz(bakiye)}
                </Yazi>

                <Dugme
                  title="Oyun transferini tamamla"
                  onPress={transferYap}
                />
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </>
      )}

      {/* İŞLEM DETAYI */}
      {sayfa === "receipt" && seciliIslem && (() => {
        const DetayYazi = fontlarHazir ? HareketFontYazi : Yazi;
        // PNG eklemek istersen null yerine require("./assets/paylasim.png") yaz.
        const paylasimResmi = require("./assets/paylasim.png");
        const tarihDegeri = tarih => tarih.split(".").map(Number).reduce((v,n,i) => v+n*[1,100,10000][i],0);
        const detayListesi = [...hareketler].sort(oyunSirala);
        const detayIndex = detayListesi.findIndex(i => i.id === seciliIslem.id);
        const alanlar = seciliIslem.oyunKaydi ? [
          ["İŞLEM ADI", seciliIslem.name],
          ["GÖNDEREN", seciliIslem.gonderen],
          ["GÖNDEREN ADI", kullanici.ad],
          ["ALICI", seciliIslem.aliciAdi],
          ["ALICI ADI", seciliIslem.monopolyKart || "—"],
          ["TUTAR", paraYaz(seciliIslem.toplamTutar ?? Math.abs(seciliIslem.amount))],
          ["BANKA ADI", seciliIslem.kurum],
          ["REFERANS NUMARASI", seciliIslem.oyunReferans || "-"],
          ["TARİH", seciliIslem.date],
          ["SAAT", seciliIslem.saat],
          ["DEKONT NO", "" + (seciliIslem.referans || seciliIslem.id)],
          ["İŞLEM KANALI", seciliIslem.kanal]
        ] : [
          ["İŞLEM ADI", seciliIslem.name],
          ["GÖNDEREN", seciliIslem.amount < 0 ? "Sanal hesabım" : seciliIslem.other],
          ["ALICI", seciliIslem.amount < 0 ? "Sanal oyuncu hesabı" : "Sanal hesabım"],
          ["ALICI ADI", seciliIslem.amount < 0 ? seciliIslem.other : "Demo kullanıcı"],
          ["TUTAR", paraYaz(Math.abs(seciliIslem.amount))],
          ["BANKA ADI", "Sanal banka (demo)"],
          ["TARİH", seciliIslem.date],
          ["SAAT", seciliIslem.id > 100000000000 ? new Date(seciliIslem.id).toLocaleTimeString("tr-TR") : "—"],
          ["DEKONT NO", "GAME-" + seciliIslem.id],
          ["İŞLEM KANALI", "ZANNAT DEMO"]
        ];
        const paylas = () => Share.share({ message: "ZANNAT MOBİL — OYUN DEMO\nGerçek banka işlemi değildir.\n" + alanlar.map(([ad, deger]) => ad + ": " + deger).join("\n") }).catch(() => Alert.alert("Paylaşım", "Paylaşım açılamadı."));
        return <>
          <View style={{ backgroundColor: KIRMIZI, height: 48, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 18 }}>
            <TouchableOpacity accessibilityLabel="Geri" onPress={() => git("transactions", true)} style={{ width: 36 }}><Text style={{ color: "white", fontSize: 27 }}>←</Text></TouchableOpacity>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, flex: 1 }}><DetayYazi style={{ color: "white", fontSize: 12, fontWeight: "600" }}>  </DetayYazi><DetayYazi style={{ color: "white", fontSize: 17, fontWeight: "600" }}>İşlem detayı</DetayYazi><DetayYazi style={{ color: "white", fontSize: 12, fontWeight: "600" }}>    </DetayYazi></View>
            <TouchableOpacity accessibilityLabel="Demo işlemini paylaş" onPress={() => { setPdfGizli(false); git("gamePdf"); }} style={{ width: 36, alignItems: "flex-end" }}>
              {paylasimResmi ? <Image source={paylasimResmi} resizeMode="contain" style={{ width: 38, height: 38 }} /> : <View style={{ width: 24, height: 26, alignItems: "center" }}>
                <View style={{ position: "absolute", bottom: 2, width: 18, height: 15, borderWidth: 1.6, borderColor: "white", borderRadius: 2 }} />
                <View style={{ position: "absolute", top: 0, width: 9, height: 15, backgroundColor: KIRMIZI }} />
                <View style={{ position: "absolute", top: 2, width: 1.6, height: 15, backgroundColor: "white" }} />
                <View style={{ position: "absolute", top: 3, width: 8, height: 8, borderTopWidth: 1.6, borderLeftWidth: 1.6, borderColor: "white", transform: [{ rotate: "45deg" }] }} />
              </View>}
            </TouchableOpacity>
          </View>
          <View style={{ flex: 1, backgroundColor: "#F4F5F8" }}>
            <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 12 }}>
              <View style={{ backgroundColor: "#FFFFFF", borderRadius: 8, paddingHorizontal: 22, paddingVertical: 12 }}>
              {alanlar.map(([ad, deger], index) => <View key={ad} style={{ paddingVertical: 8, borderBottomWidth: index < alanlar.length - 1 ? 1 : 0, borderBottomColor: "#E5E6EA" }}>
                <DetayYazi style={{ color: "#505258", fontSize: 14, fontWeight: "500" }}>{ad}</DetayYazi>
                <DetayYazi style={{ color: "#17181B", fontSize: 14, fontWeight: "600", marginTop: 3 }}>{deger}</DetayYazi>
              </View>)}
              </View>
              <DetayYazi style={{ color: GRI, fontSize: 12, marginTop: 10, textAlign: "center" }}></DetayYazi>
            </ScrollView>
              <DetayYazi style={{ color: KIRMIZI, fontSize: 14, fontWeight: "600", marginBottom: 10, textAlign: "center" }}></DetayYazi>
            <View style={{ flexDirection: "row", gap: 12, paddingHorizontal: 18, paddingVertical: 12, backgroundColor: "#F4F5F8" }}>
              {[["Önceki", -1], ["Sonraki", 1]].map(([ad, yon]) => {
                const hedef = detayIndex + yon;
                const pasif = detayIndex < 0 || hedef < 0 || hedef >= detayListesi.length;
                
                return <TouchableOpacity key={ad} disabled={pasif} onPress={() => setSeciliIslem(detayListesi[hedef])} style={{ flex: 1, height: 42, borderRadius: 24, borderWidth: 1, borderColor: KIRMIZI, opacity: 1, alignItems: "center", justifyContent: "center" }}><DetayYazi style={{ fontSize: 13, fontWeight: "600", color: KIRMIZI }}>{ad}</DetayYazi></TouchableOpacity>;
              })}
            </View>
          </View>
        </>;
      })()}

      {/* OYUN PDF GÖRÜNTÜLEYİCİ */}
      {sayfa === "gamePdf" && seciliIslem && (() => {
        const dosya = oyunPdfleri[seciliIslem.id];
        const PdfYazi = fontlarHazir ? HareketFontYazi : Yazi;
        return <>
          <View style={{ backgroundColor: KIRMIZI, height: 48, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 18 }}>
            <TouchableOpacity accessibilityLabel="Geri" onPress={() => git("receipt", true)} style={{ width: 36 }}><Text style={{ color: "white", fontSize: 27 }}>←</Text></TouchableOpacity>
            <PdfYazi style={{ color: "white", fontSize: 17, fontWeight: "600" }}>       Dekont       </PdfYazi>
            <View style={{ width: 36 }} />
          </View>
          <View style={{ flex: 1, backgroundColor: "#F4F5F8", paddingHorizontal: 16, paddingTop: 5, paddingBottom: 18 }}>
            <View style={{ flex: 1, backgroundColor: "#F4F5F8" }}>
              {dosya && !pdfGizli ? <OyunPdfOnizleme key={dosya.uri} uri={dosya.uri} /> : <TouchableOpacity onPress={pdfSec} style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 20 }}><PdfYazi style={{ color: GRI, fontSize: 15, textAlign: "center" }}>{pdfGizli ? "Önizleme gizli" : "Oyun PDF dosyası seç"}</PdfYazi></TouchableOpacity>}
            </View>
            {!dosya && <TouchableOpacity onPress={pdfSec} style={{ paddingVertical: 8, alignItems: "center" }}><PdfYazi style={{ color: KIRMIZI, fontSize: 13 }}>PDF ekle</PdfYazi></TouchableOpacity>}
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 64, backgroundColor: "#FFFFFF", borderRadius: 8, marginTop: 24, paddingVertical: 12, paddingHorizontal: 18 }}><PdfYazi style={{ fontSize: 13, color: "#20232B", fontWeight: "600" }}>Adres ve kimlik bilgilerimi gizle</PdfYazi><TouchableOpacity accessibilityRole="switch" accessibilityLabel="PDF önizlemesini gizle" accessibilityState={{ checked: pdfGizli }} activeOpacity={0.85} onPress={() => setPdfGizli(v => !v)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} style={{ width: 44, height: 28, borderRadius: 14, padding: 2, backgroundColor: pdfGizli ? KIRMIZI : "#999BA3", justifyContent: "center", alignItems: pdfGizli ? "flex-end" : "flex-start" }}><View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: "#FFFFFF" }} /></TouchableOpacity></View>
            <TouchableOpacity onPress={() => Share.share({ message: "ZANNAT MOBİL — OYUN DEMO\nGerçek banka işlemi değildir.\nOyun işlem no: GAME-" + seciliIslem.id }).catch(() => Alert.alert("Paylaşım", "Paylaşım açılamadı."))} style={{ backgroundColor: KIRMIZI, height: 48, borderRadius: 26, flexDirection: "row", alignItems: "center", justifyContent: "center", marginTop: 24, gap: 0 }}><Image source={require("./assets/paylasim.png")} resizeMode="contain" style={{ width: 38, height: 30 }} /><PdfYazi style={{ color: "white", fontSize: 14, fontWeight: "400" }}>Paylaş</PdfYazi></TouchableOpacity>
            <PdfYazi style={{ color: KIRMIZI, fontSize: 13, fontWeight: "600", textAlign: "center", marginTop: 6, marginBottom: 0 }}>        </PdfYazi>
          </View>
        </>;
      })()}

      {/* AYARLAR */}
      {sayfa === "settings" && (
        <>
          <UstBaslik
            title="Ayarlar"
            back={geri}
          />

          <View style={{ padding: 18 }}>
            <View style={stiller.kart}>
              <Yazi style={{
                fontWeight: "800",
                fontSize: 17
              }}>
                Zannat Mobil
              </Yazi>

              <Yazi style={{
                color: GRI,
                marginTop: 9
              }}>
                Oyun / Demo • Sürüm 1.0
              </Yazi>

              <Yazi style={{
                marginTop: 15
              }}>
                Demo şifre: {demoSifre}
              </Yazi>
            </View>

            <Dugme
              title="Oturumu kapat"
              onPress={() => {
                setSekme("Ana sayfa");
                setSifre("");
                git("login");
              }}
            />
          </View>
        </>
      )}

      {sayfa !== "receipt" && sayfa !== "gamePdf" && altGezinme}
    </SafeAreaView>
  );
}

export default function App() {
  const [profiller, setProfiller] = useState(null);
  const kilit = useRef(false);
  const anahtar = "zannat-demo-profiller-v1";
  useEffect(() => {
    AsyncStorage.getItem(anahtar).then(raw => setProfiller(raw ? JSON.parse(raw) : { aktif: "ilk", liste: [{id:"ilk",ad:"Emir"}] })).catch(() => Alert.alert("Depolama", "Profiller okunamadı. Uygulamayı yeniden açın."));
  }, []);
  const yaz = async yeni => {
    if (kilit.current) return false;
    kilit.current = true;
    try { await AsyncStorage.setItem(anahtar, JSON.stringify(yeni)); setProfiller(yeni); return true; }
    catch { Alert.alert("Depolama", "Profil kaydedilemedi."); return false; }
    finally { kilit.current = false; }
  };
  const kullaniciSec = id => yaz({...profiller, aktif:id});
  const kullaniciEkle = ad => yaz({...profiller,liste:[...profiller.liste,{id:"p-"+Date.now()+"-"+Math.random().toString(36).slice(2),ad}]});
  const kullaniciAdDegistir = (id,ad) => yaz({...profiller,liste:profiller.liste.map(k => k.id===id ? {...k,ad} : k)});
  const kullaniciSifreDegistir = (id,demoSifre) => yaz({...profiller,liste:profiller.liste.map(k => k.id===id ? {...k,demoSifre} : k)});
  const kullaniciSil = async id => {
    if (id === profiller.aktif) return;
    if (await yaz({...profiller,liste:profiller.liste.filter(k=>k.id!==id)})) {
      try { await AsyncStorage.multiRemove(["zannat-demo-hesaplar-v1"+(id==="ilk"?"":":"+id),"zannat-demo-calisma-v1:"+id]); }
      catch { Alert.alert("Depolama", "Profil kaldırıldı ancak eski yerel veriler temizlenemedi."); }
    }
  };
  const kullanici = profiller?.liste.find(k=>k.id===profiller.aktif);
  return <SafeAreaProvider>{kullanici ? <Uygulama key={kullanici.id} kullanici={kullanici} kullanicilar={profiller.liste} kullaniciSec={kullaniciSec} kullaniciEkle={kullaniciEkle} kullaniciSil={kullaniciSil} kullaniciAdDegistir={kullaniciAdDegistir} kullaniciSifreDegistir={kullaniciSifreDegistir} /> : <View style={{flex:1,justifyContent:"center"}}><ActivityIndicator /></View>}</SafeAreaProvider>;
}
