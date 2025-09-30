import React from 'react'

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }
  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error('UI crashed:', error, info)
  }
  handleReload = () => {
    this.setState({ hasError: false, error: null })
    window.location.reload()
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{display:'grid',placeItems:'center',height:'100vh',background:'#0b141a',color:'#e9edef',padding:'16px'}}>
          <div style={{maxWidth:560,textAlign:'center'}}>
            <h2 style={{fontSize:22,marginBottom:8}}>Something went wrong</h2>
            <pre style={{whiteSpace:'pre-wrap',textAlign:'left',background:'#1f2c33',padding:12,borderRadius:8,overflow:'auto'}}>{String(this.state.error)}</pre>
            <button onClick={this.handleReload} style={{marginTop:12,background:'#25d366',color:'#111b21',border:'none',padding:'8px 12px',borderRadius:6,cursor:'pointer'}}>Reload</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
