import { useState, useEffect } from 'react'
import { useWeb3ModalProvider, useWeb3ModalAccount } from '@web3modal/ethers/react'
import { BrowserProvider, Contract, parseEther, formatEther } from 'ethers'
import { contractABI, contractAddress } from './abi'

const types = ["Uy", "Yer", "Ofis", "Kvartira"];

function App() {
  const { address, isConnected } = useWeb3ModalAccount()
  const { walletProvider } = useWeb3ModalProvider()

  const [propLoc, setPropLoc] = useState('')
  const [propType, setPropType] = useState(0)
  const [docHash, setDocHash] = useState('')
  
  const [propId, setPropId] = useState('')
  const [salePrice, setSalePrice] = useState('')
  const [queryId, setQueryId] = useState('')
  const [history, setHistory] = useState([])
  const [propertyData, setPropertyData] = useState(null)
  const [accessUser, setAccessUser] = useState('')

  const [notify, setNotify] = useState({ type: '', text: '' })

  const alertMsg = (type, text) => {
    setNotify({ type, text })
    if (type !== 'wait') setTimeout(() => setNotify({ type: '', text: '' }), 6000)
  }

  const getContract = async (signed = false) => {
    if (!walletProvider) return null
    const provider = new BrowserProvider(walletProvider)
    return new Contract(contractAddress, contractABI, signed ? await provider.getSigner() : provider)
  }

  const register = async () => {
    try {
      alertMsg('wait', 'Blokcheyn orqali ro\'yxatdan o\'tkazilmoqda...')
      const contract = await getContract(true)
      const tx = await contract.registerProperty(propLoc, propType, docHash)
      await tx.wait()
      alertMsg('success', 'Mulk muvaffaqiyatli ro\'yxatdan o'tdi!')
    } catch (e) { alertMsg('error', e.message) }
  }

  const listSale = async () => {
    try {
      alertMsg('wait', 'Sotuvga qo\'yilmoqda...')
      const contract = await getContract(true)
      const tx = await contract.listForSale(propId, parseEther(salePrice))
      await tx.wait()
      alertMsg('success', 'Mulk bozorga chiqarildi!')
    } catch (e) { alertMsg('error', e.message) }
  }

  const buy = async (id, price) => {
    try {
      alertMsg('wait', 'Sotib olish jarayoni amalga oshirilmoqda...')
      const contract = await getContract(true)
      const tx = await contract.buyProperty(id, { value: price })
      await tx.wait()
      alertMsg('success', 'Tabriklaymiz! Siz yangi mulk egasisiz!')
    } catch (e) { alertMsg('error', e.message) }
  }

  const fetchProperty = async () => {
    try {
      alertMsg('wait', 'Ma\'lumotlar yuklanmoqda...')
      const contract = await getContract(false)
      const data = await contract.properties(queryId)
      const hist = await contract.getPropertyHistory(queryId)
      setPropertyData(data)
      setHistory(hist)
      alertMsg('success', 'Ma\'lumotlar yangilandi')
    } catch (e) { alertMsg('error', 'Mulk topilmadi!') }
  }

  return (
    <div className="container">
      <header>
        <div className="logo">🏰 RealEstateChain</div>
        <w3m-button />
      </header>

      {notify.text && (
        <div style={{
          padding: '1rem', marginBottom: '2.5rem', borderRadius: '1rem', 
          background: notify.type === 'error' ? '#fee2e2' : notify.type === 'wait' ? '#f5f3ff' : '#dcfce7',
          color: notify.type === 'error' ? '#991b1b' : notify.type === 'wait' ? '#5b21b6' : '#166534',
          textAlign: 'center', fontWeight: 'bold', border: '1px solid currentColor'
        }}>
          {notify.type === 'wait' && '⏳ '} {notify.text}
        </div>
      )}

      <div className="grid">
        {/* Registration */}
        <div className="card">
          <h2>🏠 Mulkni Ro'yxatdan O'tkazish</h2>
          <input className="input-box" placeholder="Manzil (shahar, tuman...)" value={propLoc} onChange={e => setPropLoc(e.target.value)} />
          <select className="input-box" value={propType} onChange={e => setPropType(e.target.value)}>
             {types.map((t, i) => <option key={i} value={i}>{t}</option>)}
          </select>
          <input className="input-box" placeholder="Hujjat Xeshi (Kadastr ID)" value={docHash} onChange={e => setDocHash(e.target.value)} />
          <button onClick={register}>Blokcheynga kiritish</button>
        </div>

        {/* Management */}
        <div className="card">
          <h2>💰 Sotuv va Boshqaruv</h2>
          <input className="input-box" placeholder="Mulk ID raqami" value={propId} onChange={e => setPropId(e.target.value)} />
          <input className="input-box" placeholder="Sotuv narxi (ETH)" value={salePrice} onChange={e => setSalePrice(e.target.value)} />
          <button onClick={listSale} style={{marginBottom: '1rem'}}>Sotuvga Qo'yish</button>
          
          <input className="input-box" placeholder="Ruxsat beriluvchi adresi" value={accessUser} onChange={e => setAccessUser(e.target.value)} />
          <button className="secondary" onClick={async () => {
             try {
               alertMsg('wait', 'Ruxsat berilmoqda...')
               const contract = await getContract(true)
               const tx = await contract.grantDocumentAccess(propId, accessUser)
               await tx.wait()
               alertMsg('success', 'Ruxsat berildi!')
             } catch (e) { alertMsg('error', e.message) }
          }}>Hujjatga Ruxsat Berish</button>
        </div>

        {/* Audit & Market */}
        <div className="card" style={{gridColumn: 'span 2'}}>
          <h2>📊 Mulk Auditi va Bozor</h2>
          <div style={{display: 'flex', gap: '0.75rem', marginBottom: '2.5rem'}}>
             <input className="input-box" placeholder="Mulk ID raqamini kiriting..." value={queryId} onChange={e => setQueryId(e.target.value)} />
             <button style={{width: '220px'}} onClick={fetchProperty}>Mulkni Izlash</button>
          </div>

          {propertyData && propertyData.id.toString() !== '0' && (
             <div className="prop-item">
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
                   <div>
                     <span className="badge badge-private">{types[Number(propertyData.propertyType)]}</span>
                     <h3>🏡 {propertyData.location}</h3>
                     <p style={{color: '#94a3b8'}}>Ega: {propertyData.currentOwner}</p>
                   </div>
                   {propertyData.isForSale && (
                     <div style={{textAlign: 'right'}}>
                        <span className="badge badge-sale">SOTUVDA</span>
                        <div style={{fontSize: '1.5rem', fontWeight: '800', marginBottom: '0.5rem'}}>{formatEther(propertyData.price)} ETH</div>
                        <button style={{width: '150px'}} onClick={() => buy(propertyData.id, propertyData.price)}>Sotib Olish</button>
                     </div>
                   )}
                </div>

                <div style={{marginTop: '2rem'}}>
                   <h4>📜 Egalik Tarixi (Blockchain Audit)</h4>
                   {history.map((h, i) => (
                     <div key={i} className="history-line">
                        <div>{h.from === '0x0000000000000000000000000000000000000000' ? '🆕 Ro\'yxatdan o\'tdi' : `🔄 ${h.from.substring(0, 6)}... dan o'tdi`}</div>
                        <div style={{fontSize: '0.85rem', color: '#64748b'}}>
                          Ega: {h.to} | Sana: {new Date(Number(h.timestamp) * 1000).toLocaleString()}
                        </div>
                     </div>
                   ))}
                </div>
             </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
