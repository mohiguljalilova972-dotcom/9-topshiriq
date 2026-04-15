import { useState, useEffect } from 'react'
import { useWeb3ModalProvider, useWeb3ModalAccount } from '@web3modal/ethers/react'
import { BrowserProvider, Contract } from 'ethers'
import { contractABI, contractAddress } from './abi'

const statuses = ["Produced", "InTransit", "Delivered", "Sold"];

function App() {
  const { address, isConnected } = useWeb3ModalAccount()
  const { walletProvider } = useWeb3ModalProvider()

  const [productName, setProductName] = useState('')
  const [initialLoc, setInitialLoc] = useState('')
  const [productId, setProductId] = useState('')
  const [newOwner, setNewOwner] = useState('')
  const [updStatus, setUpdStatus] = useState(0)
  const [updLoc, setUpdLoc] = useState('')
  
  const [history, setHistory] = useState([])
  const [productData, setProductData] = useState(null)
  
  const [msg, setMsg] = useState({ type: '', text: '' })

  const showMsg = (type, text) => {
    setMsg({ type, text })
    if (type !== 'info') setTimeout(() => setMsg({ type: '', text: '' }), 5000)
  }

  const getContract = async (signed = false) => {
    if (!walletProvider) return null
    const provider = new BrowserProvider(walletProvider)
    return new Contract(contractAddress, contractABI, signed ? await provider.getSigner() : provider)
  }

  const createProduct = async () => {
    try {
      showMsg('info', 'Blokcheynga kiritilmoqda...')
      const contract = await getContract(true)
      const tx = await contract.createProduct(productName, initialLoc)
      await tx.wait()
      showMsg('success', 'Mahsulot muvaffaqiyatli yaratildi!')
      setProductName(''); setInitialLoc('')
    } catch (e) { showMsg('error', e.message) }
  }

  const transferOwnership = async () => {
    try {
      showMsg('info', 'Egalik huquqi o\'tkazilmoqda...')
      const contract = await getContract(true)
      const tx = await contract.transferOwnership(productId, newOwner)
      await tx.wait()
      showMsg('success', 'Mahsulot yangi egaga o\'tkazildi!')
    } catch (e) { showMsg('error', e.message) }
  }

  const updateStatus = async () => {
    try {
      showMsg('info', 'Status yangilanmoqda...')
      const contract = await getContract(true)
      const tx = await contract.updateStatus(productId, updStatus, updLoc)
      await tx.wait()
      showMsg('success', 'Holat yangilandi!')
    } catch (e) { showMsg('error', e.message) }
  }

  const fetchAudit = async () => {
    try {
      showMsg('info', 'Audit tarixini yuklash...')
      const contract = await getContract(false)
      const data = await contract.verifyProduct(productId)
      const audit = await contract.getProductHistory(productId)
      setProductData(data[0])
      setHistory(audit)
      showMsg('success', 'Tarix yangilandi')
    } catch (e) { showMsg('error', 'Mahsulot topilmadi!') }
  }

  return (
    <div className="container">
      <header>
        <div className="title">🚚 Logistics Tracker</div>
        <w3m-button />
      </header>

      {msg.text && (
        <div style={{
          padding: '1rem', marginBottom: '2rem', borderRadius: '0.5rem', 
          background: msg.type === 'error' ? '#fee2e2' : msg.type === 'info' ? '#fef9c3' : '#dcfce7',
          color: msg.type === 'error' ? '#991b1b' : msg.type === 'info' ? '#854d0e' : '#166534',
          textAlign: 'center'
        }}>
          {msg.text}
        </div>
      )}

      <div className="grid">
        {/* Manufacturer */}
        <div className="card">
          <h2>🏗 Ishlab chiqaruvchi</h2>
          <input className="input-box" placeholder="Mahsulot nomi" value={productName} onChange={e => setProductName(e.target.value)} />
          <input className="input-box" placeholder="Zavod manzili (shahar)" value={initialLoc} onChange={e => setInitialLoc(e.target.value)} />
          <button onClick={createProduct}>Tizimga kiritish</button>
        </div>

        {/* Logistics Operations */}
        <div className="card">
          <h2>🔄 Logistika va Eksport</h2>
          <input className="input-box" placeholder="Mahsulot ID" value={productId} onChange={e => setProductId(e.target.value)} />
          <input className="input-box" placeholder="Yangi ega adresi (0x...)" value={newOwner} onChange={e => setNewOwner(e.target.value)} />
          <button onClick={transferOwnership} style={{marginBottom: '1rem'}}>Egalikni o'tkazish</button>
          
          <div style={{display: 'flex', gap: '0.5rem'}}>
            <select className="input-box" value={updStatus} onChange={e => setUpdStatus(e.target.value)}>
              {statuses.map((s, i) => <option key={i} value={i}>{s}</option>)}
            </select>
            <input className="input-box" placeholder="Hozirgi manzil" value={updLoc} onChange={e => setUpdLoc(e.target.value)} />
          </div>
          <button onClick={updateStatus}>Holatni yangilash</button>
        </div>

        {/* Audit & Verification */}
        <div className="card" style={{gridColumn: 'span 2'}}>
          <h2>📜 Ta'minot Zanjiri Auditi</h2>
          <div style={{display: 'flex', gap: '0.5rem', marginBottom: '2rem'}}>
             <input className="input-box" placeholder="Mahsulot ID raqamini kiriting..." value={productId} onChange={e => setProductId(e.target.value)} />
             <button style={{width: '200px'}} onClick={fetchAudit}>Auditi ko'rish</button>
          </div>

          {productData && (
             <div style={{marginBottom: '2rem', padding: '1.5rem', border: '1px solid var(--primary)', borderRadius: '1rem'}}>
                <h3>📦 {productData.name} (Haqiqiy Mahsulot)</h3>
                <div>Ishlab chiqaruvchi: {productData.manufacturer}</div>
                <div>Hozirgi ega: {productData.currentOwner}</div>
             </div>
          )}

          <div className="history-list">
             {history.map((h, i) => (
               <div key={i} className="history-item">
                  <span className={`status-label status-${statuses[Number(h.status)].toLowerCase().replace('in', '')}`}>
                    {statuses[Number(h.status)]}
                  </span>
                  <div>Joylashuv: <strong>{h.location}</strong></div>
                  <div className="audit-meta">
                    Sana: {new Date(Number(h.timestamp) * 1000).toLocaleString()} | Ega: {h.owner}
                  </div>
               </div>
             ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
