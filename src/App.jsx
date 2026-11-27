import { useEffect, useState } from 'react'
import { Camera, MapPin, Plus, LogOut, Palette, Search, LocateFixed, Trash2, X, Images, Menu, ArrowRight, Sparkles } from 'lucide-react'
import { Camera as NativeCamera, CameraResultType, CameraSource } from '@capacitor/camera'
import { Geolocation } from '@capacitor/geolocation'
import { supabase, isSupabaseConfigured } from './lib/supabase'

const demo = [
  { id:'demo-1', titulo_obra:'Cores que contam histórias', artista:'Coletivo Rua Viva', latitude:-23.5505, longitude:-46.6333, foto_base64:'', demo:true },
  { id:'demo-2', titulo_obra:'O jardim suspenso', artista:'Lia Santos', latitude:-23.5489, longitude:-46.6388, foto_base64:'', demo:true },
  { id:'demo-3', titulo_obra:'Entre linhas e sonhos', artista:'Artista independente', latitude:-23.5540, longitude:-46.6400, foto_base64:'', demo:true },
]

function App() {
  const [session, setSession] = useState(null)
  const [screen, setScreen] = useState('login')
  const [items, setItems] = useState(demo)
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [isSignup, setIsSignup] = useState(false)
  const [search, setSearch] = useState('')
  const [title, setTitle] = useState('')
  const [artist, setArtist] = useState('')
  const [photo, setPhoto] = useState('')
  const [coords, setCoords] = useState(null)
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      if (data.session) setScreen('gallery')
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s)
      setScreen(s ? 'gallery' : 'login')
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  useEffect(() => { if (session) loadWorks() }, [session])

  async function loadWorks() {
    if (!supabase || !session) return
    setLoading(true)
    const { data, error } = await supabase.from('obras_urbanas').select('*').order('created_at', { ascending: false })
    if (error) setNotice('Não foi possível carregar as obras: ' + error.message)
    else setItems(data || [])
    setLoading(false)
  }

  async function authenticate(e) {
    e.preventDefault()
    if (!isSupabaseConfigured) {
      setNotice('Configure o arquivo .env com as credenciais do Supabase para entrar.')
      return
    }
    setLoading(true)
    const result = isSignup
      ? await supabase.auth.signUp({ email, password, options: { data: { nome: name } } })
      : await supabase.auth.signInWithPassword({ email, password })
    if (result.error) setNotice(result.error.message)
    else if (isSignup && !result.data.session) setNotice('Cadastro realizado! Confirme seu e-mail para acessar.')
    else { setSession(result.data.session); setScreen('gallery'); setNotice('') }
    setLoading(false)
  }

  async function logout() {
    if (supabase) await supabase.auth.signOut()
    setSession(null); setScreen('login')
  }

  async function takePhoto() {
    try {
      const result = await NativeCamera.getPhoto({ quality: 75, allowEditing: false, resultType: CameraResultType.DataUrl, source: CameraSource.Prompt })
      setPhoto(result.dataUrl || '')
      setNotice('Foto adicionada à catalogação.')
    } catch (e) { if (e?.message) setNotice('Câmera: ' + e.message) }
  }

  async function getLocation() {
    try {
      const permission = await Geolocation.requestPermissions()
      if (permission.location === 'denied') { setNotice('Permita o acesso à localização nas configurações do aparelho.'); return }
      const position = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 15000 })
      setCoords({ latitude: position.coords.latitude, longitude: position.coords.longitude })
      setNotice('Localização capturada com sucesso.')
    } catch (e) { setNotice('Não foi possível obter o GPS. Verifique a permissão e tente novamente.') }
  }

  async function saveWork(e) {
    e.preventDefault()
    if (!title.trim()) { setNotice('Dê um título para a obra antes de salvar.'); return }
    if (!session || !supabase) { setNotice('Entre com sua conta para cadastrar uma obra no catálogo.'); return }
    setSaving(true)
    const { error } = await supabase.from('obras_urbanas').insert({
      user_id: session.user.id, titulo_obra: title.trim(), artista: artist.trim() || null,
      foto_base64: photo || null, latitude: coords?.latitude ?? null, longitude: coords?.longitude ?? null
    })
    if (error) setNotice('Erro ao salvar: ' + error.message)
    else { setTitle(''); setArtist(''); setPhoto(''); setCoords(null); setNotice('Obra catalogada!'); setScreen('gallery'); await loadWorks() }
    setSaving(false)
  }

  async function deleteWork(id) {
    if (!supabase || !confirm('Deseja excluir esta obra?')) return
    const { error } = await supabase.from('obras_urbanas').delete().eq('id', id)
    if (error) setNotice('Não foi possível excluir: ' + error.message)
    else { setItems(items.filter(x => x.id !== id)); setNotice('Obra excluída.') }
  }

  const visible = items.filter(x => `${x.titulo_obra} ${x.artista || ''}`.toLowerCase().includes(search.toLowerCase()))

  return <div className="app-shell">
    <header className="topbar">
      <button className="brand" onClick={() => setScreen(session ? 'gallery' : 'login')}><span className="brand-mark"><Palette size={19}/></span><span>Arte<span className="brand-accent">Rua</span></span></button>
      <div className="top-actions"><span className="city-tag"><span className="live-dot"/> GALERIA DA CIDADE</span>{session && <button className="icon-btn" aria-label="Sair" onClick={logout}><LogOut size={18}/></button>}</div>
    </header>

    {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Fechar"><X size={15}/></button></div>}

    {screen === 'login' ? <main className="login-layout">
      <section className="login-art">
        <div className="art-label"><Sparkles size={14}/> CULTURA EM CADA ESQUINA</div>
        <h1>A cidade é<br/><em>uma galeria</em><br/>a céu aberto.</h1>
        <p>Descubra histórias, artistas e intervenções que transformam espaços urbanos em arte.</p>
        <div className="art-stats"><div><strong>01</strong><span>Olhe ao redor</span></div><div><strong>02</strong><span>Descubra a arte</span></div><div><strong>03</strong><span>Registre e compartilhe</span></div></div>
        <div className="paint-stroke"/>
      </section>
      <section className="login-panel">
        <div className="panel-kicker">BEM-VINDO AO ARTERUA</div>
        <h2>{isSignup ? 'Crie sua conta' : 'Entre na galeria'}</h2>
        <p className="muted">A arte urbana merece ser encontrada.</p>
        <form onSubmit={authenticate} className="auth-form">
          {isSignup && <label>Nome<input value={name} onChange={e=>setName(e.target.value)} placeholder="Como podemos te chamar?" required/></label>}
          <label>E-mail<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="voce@email.com" required/></label>
          <label>Senha<input type="password" minLength="6" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Mínimo de 6 caracteres" required/></label>
          <button className="primary-btn" disabled={loading}>{loading ? 'Aguarde...' : isSignup ? 'Criar conta' : 'Entrar'} <ArrowRight size={17}/></button>
        </form>
        <p className="switch-auth">{isSignup ? 'Já tem uma conta?' : 'Ainda não tem cadastro?'} <button onClick={()=>{setIsSignup(!isSignup);setNotice('')}}>{isSignup ? 'Fazer login' : 'Criar conta'}</button></p>
        {!isSupabaseConfigured && <div className="setup-hint">Modo de demonstração visual. Configure o Supabase no arquivo <b>.env</b> para ativar login e salvamento.</div>}
      </section>
    </main> : screen === 'gallery' ? <main className="content">
      <section className="welcome-row"><div><div className="eyebrow">EXPLORE • DESCUBRA • VALORIZE</div><h1>Galeria <em>urbana.</em></h1><p>Um catálogo vivo das expressões artísticas da cidade.</p></div><button className="primary-btn add-btn" onClick={()=>{setScreen('catalog');setNotice('')}}><Plus size={18}/> Catalogar obra</button></section>
      <section className="feature-banner"><div className="feature-copy"><span className="feature-tag">ARTE QUE OCUPA A CIDADE</span><h2>Todo muro tem<br/>uma história.</h2><p>Encontre beleza nos caminhos de todos os dias.</p></div><div className="feature-art"><div className="sun"/><div className="building b1"/><div className="building b2"/><div className="graffiti">ARTE<br/><span>VIVA!</span></div></div></section>
      <div className="section-heading"><div><div className="eyebrow">MAPEAMENTO COLABORATIVO</div><h2>Obras catalogadas <span>{items.length.toString().padStart(2,'0')}</span></h2></div><div className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar obra ou artista..."/></div></div>
      {loading && <p className="muted">Carregando obras...</p>}
      <div className="works-grid">{visible.map((work,i)=><article className="work-card" key={work.id}>
        <div className={`work-image image-${i%3}`}>{work.foto_base64 ? <img src={work.foto_base64} alt={work.titulo_obra}/> : <div className="abstract-art"><span>{['EXPRESSÃO','CIDADE','MOVIMENTO'][i%3]}</span><b>{['ARTE','VIVA','RUA'][i%3]}</b><i/></div>}<span className="work-number">OBRA {String(i+1).padStart(2,'0')}</span></div>
        <div className="work-info"><div><h3>{work.titulo_obra}</h3><p>{work.artista || 'Artista não identificado'}</p></div>{work.demo ? <span className="demo-tag">EXEMPLO</span> : <button className="delete-btn" onClick={()=>deleteWork(work.id)} title="Excluir obra"><Trash2 size={16}/></button>}</div>
        <div className="work-location"><MapPin size={14}/>{work.latitude != null && work.longitude != null ? `${Number(work.latitude).toFixed(4)}, ${Number(work.longitude).toFixed(4)}` : 'Localização não informada'}</div>
      </article>)}</div>
      {!visible.length && <div className="empty-state"><Images size={30}/><h3>Nenhuma obra encontrada</h3><p>Tente outra busca ou cadastre uma nova obra.</p></div>}
      <footer>ARTERUA <span>•</span> A CIDADE TAMBÉM É ARTE</footer>
    </main> : <main className="content catalog-content">
      <button className="back-link" onClick={()=>setScreen('gallery')}>← Voltar para a galeria</button>
      <div className="catalog-heading"><div className="eyebrow">CONTRIBUA COM O CATÁLOGO</div><h1>Catalogar <em>uma obra.</em></h1><p>Registre a arte que encontrou pelo caminho.</p></div>
      <form className="catalog-form" onSubmit={saveWork}>
        <div className="form-main">
          <label>Título da obra<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Ex.: As cores do nosso bairro" required/></label>
          <label>Artista ou coletivo <span className="optional">OPCIONAL</span><input value={artist} onChange={e=>setArtist(e.target.value)} placeholder="Nome do artista, se souber"/></label>
          <div className="native-actions"><div className="native-card"><span className="native-icon"><Camera/></span><div><b>Fotografia da obra</b><small>{photo ? 'Foto pronta para salvar' : 'Use a câmera do dispositivo'}</small></div><button type="button" className="outline-btn" onClick={takePhoto}>{photo ? 'Trocar foto' : 'Abrir câmera'}</button></div>
          {photo && <img className="photo-preview" src={photo} alt="Prévia da obra fotografada"/>}
          <div className="native-card"><span className="native-icon gps"><LocateFixed/></span><div><b>Localização GPS</b><small>{coords ? `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}` : 'Marque onde a obra está'}</small></div><button type="button" className="outline-btn" onClick={getLocation}>{coords ? 'Atualizar GPS' : 'Capturar GPS'}</button></div></div>
          <button className="primary-btn save-btn" disabled={saving}>{saving ? 'Salvando...' : 'Salvar obra no catálogo'} <ArrowRight size={17}/></button>
        </div>
        <aside className="catalog-aside"><div className="aside-illustration"><div className="sun"/><div className="wall-art">SUA<br/><b>ARTE</b><br/>AQUI.</div></div><h3>Um registro faz diferença.</h3><p>Ao catalogar uma obra, você ajuda a preservar a memória visual da cidade e dá visibilidade a quem transforma espaços públicos.</p><div className="privacy-note"><MapPin size={16}/> A localização é opcional, mas ajuda outras pessoas a encontrarem a obra.</div></aside>
      </form>
    </main>}
  </div>
}
export default App
