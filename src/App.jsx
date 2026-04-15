import { useState, useEffect } from 'react'
import { useWeb3ModalProvider, useWeb3ModalAccount } from '@web3modal/ethers/react'
import { BrowserProvider, Contract } from 'ethers'
import { contractABI, contractAddress } from './abi'

function App() {
  const { address, isConnected } = useWeb3ModalAccount()
  const { walletProvider } = useWeb3ModalProvider()

  const [studentAddr, setStudentAddr] = useState('')
  const [studentName, setStudentName] = useState('')
  const [uniName, setUniName] = useState('')
  const [degree, setDegree] = useState('')
  const [major, setMajor] = useState('')
  
  const [diplomaId, setDiplomaId] = useState('')
  const [verifiedDip, setVerifiedDip] = useState(null)
  const [studentDiplomas, setStudentDiplomas] = useState([])
  
  const [status, setStatus] = useState({ type: '', msg: '' })

  const getContract = async (withSigner = false) => {
    if (!walletProvider) return null
    const provider = new BrowserProvider(walletProvider)
    return new Contract(contractAddress, contractABI, withSigner ? await provider.getSigner() : provider)
  }

  const notify = (type, msg) => {
    setStatus({ type, msg })
    if (type !== 'loading') setTimeout(() => setStatus({ type: '', msg: '' }), 6000)
  }

  // Universitet uchun: Diplom berish
  const issueDiploma = async () => {
    try {
      notify('loading', 'Blokcheyn orqali diplom berilmoqda...')
      const contract = await getContract(true)
      const tx = await contract.issueDiploma(studentAddr, studentName, uniName, degree, major)
      await tx.wait()
      notify('success', 'Diplom muvaffaqiyatli saqlandi!')
      setStudentAddr(''); setStudentName('')
    } catch (err) { notify('error', err.message) }
  }

  // Tekshirish: ID orqali
  const verifyDiploma = async () => {
    try {
      notify('loading', 'Diplom tekshirilmoqda...')
      const contract = await getContract(false)
      const data = await contract.verifyDiploma(diplomaId)
      setVerifiedDip(data)
      notify('success', 'Diplom ma\'lumotlari yuklandi!')
    } catch (err) {
      setVerifiedDip(null)
      notify('error', 'Bunday ID topilmadi!')
    }
  }

  // Talaba uchun: O'z profilini ko'rish
  const loadMyDiplomas = async () => {
    try {
      notify('loading', 'Diplomlaringiz yuklanmoqda...')
      const contract = await getContract(true)
      const data = await contract.getStudentDiplomas(address)
      setStudentDiplomas(data)
      notify('success', 'Ma\'lumotlar yangilandi!')
    } catch (err) { notify('error', err.message) }
  }

  return (
    <div className="container">
      <header>
        <div className="brand">🎓 EduChain Verify</div>
        <w3m-button />
      </header>

      {status.msg && <div className={`status status-${status.type}`}>{status.msg}</div>}

      <div className="dashboard">
        {/* University Portal */}
        <div className="card">
          <h2>🏛 Universitet Portali</h2>
          <input className="input-field" placeholder="Talaba Hamyon Adresi (0x...)" value={studentAddr} onChange={e => setStudentAddr(e.target.value)} />
          <input className="input-field" placeholder="Talaba F.I.O" value={studentName} onChange={e => setStudentName(e.target.value)} />
          <input className="input-field" placeholder="Oliy Ta'lim Muassasasi Nomi" value={uniName} onChange={e => setUniName(e.target.value)} />
          <input className="input-field" placeholder="Daraja (Bakalavr, Magistr...)" value={degree} onChange={e => setDegree(e.target.value)} />
          <input className="input-field" placeholder="Yo'nalish / Mutaxassislik" value={major} onChange={e => setMajor(e.target.value)} />
          <button onClick={issueDiploma}>Diplomni Tasdiqlash va Yuborish</button>
        </div>

        {/* Global Verifier */}
        <div className="card">
          <h2>🔍 Diplomni Tekshirish</h2>
          <p style={{fontSize: '0.875rem', color: '#64748b'}}>Diplom ID raqamini kiriting va uning haqiqiyligini tekshiring.</p>
          <div style={{display: 'flex', gap: '0.5rem'}}>
             <input className="input-field" placeholder="Diplom ID (masalan: 1)" value={diplomaId} onChange={e => setDiplomaId(e.target.value)} />
             <button style={{width: '200px'}} onClick={verifyDiploma}>Tekshirish</button>
          </div>
          
          {verifiedDip && (
            <div className="diploma-item" style={{background: '#f0fdf4', borderColor: '#22c55e'}}>
              <div className="degree-title">{verifiedDip.degree} diplomi</div>
              <div>Bitiruvchi: <strong>{verifiedDip.studentName}</strong></div>
              <div>Muassasa: {verifiedDip.universityName}</div>
              <div>Mutaxassislik: {verifiedDip.major}</div>
              <div className="metadata">
                <span>Vaqti: {new Date(Number(verifiedDip.issueDate) * 1000).toLocaleDateString()}</span>
                <span style={{color: '#22c55e'}}>✅ TASDIQLANGAN</span>
              </div>
            </div>
          )}
        </div>

        {/* Student View */}
        <div className="card" style={{gridColumn: 'span 2'}}>
          <h2>👤 Mening Diplomlarim</h2>
          <button className="accent" onClick={loadMyDiplomas}>Shaxsiy Diplomlarni Yuklash</button>
          
          <div style={{marginTop: '1.5rem'}}>
            {studentDiplomas.map((d, i) => (
              <div key={i} className="diploma-item">
                <div style={{display: 'flex', justifyContent: 'space-between'}}>
                   <div className="degree-title">{d.degree}</div>
                   <div style={{color: '#64748b'}}>ID: {d.id.toString()}</div>
                </div>
                <div>Universitet: <strong>{d.universityName}</strong></div>
                <div>Mutaxassislik: {d.major}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
