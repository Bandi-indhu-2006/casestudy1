import React, { useState } from 'react';

interface Asset {
  name: string;
  symbol: string;
  value: number;
  change: number;
}


interface PortfolioSummaryProps {
  assets: Asset[];
}

const PortfolioSummary = ({ assets }: PortfolioSummaryProps) => {
  if (assets.length === 0) {
    return <div><h2>Portfolio Summary</h2><p>No assets yet!</p></div>;
  }

  const totalValue = assets.reduce((sum, asset) => sum + asset.value, 0);
  const averageChange = assets.reduce((sum, asset) => sum + asset.change, 0) / assets.length;

  return (
    <div>
      <h2>Portfolio Summary</h2>
      <p>Total Value: ${totalValue.toFixed(2)}</p>
      <p>Average Change: {averageChange > 0 ? '+' : ''}{averageChange.toFixed(2)}%</p>
    </div>
  );
};

// =====================
// TASK 2 — AssetEditor
// =====================
interface AssetEditorProps {
  onUpdate: (asset: Asset, oldSymbol: string) => void;
  editingAsset: Asset | null; // asset to edit, null = adding new
}

interface AssetEditorState {
  name: string;
  symbol: string;
  value: string;
  change: string;
  error: string;
}

class AssetEditor extends React.Component<AssetEditorProps, AssetEditorState> {

  state: AssetEditorState = {
    name: '',
    symbol: '',
    value: '',
    change: '',
    error: ''
  };

  // when user clicks Edit on an asset — fill the form automatically
  componentDidUpdate(prevProps: AssetEditorProps) {
    if (this.props.editingAsset && this.props.editingAsset !== prevProps.editingAsset) {
      this.setState({
        name:   this.props.editingAsset.name,
        symbol: this.props.editingAsset.symbol,
        value:  String(this.props.editingAsset.value),
        change: String(this.props.editingAsset.change),
        error: ''
      });
    }
  }

  handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    this.setState({
      [e.target.name]: e.target.value
    } as Pick<AssetEditorState, keyof AssetEditorState>);
  };

  handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!this.state.name || !this.state.symbol || !this.state.value || !this.state.change) {
      this.setState({ error: '❌ Please fill in all fields!' });
      return;
    }

    const oldSymbol = this.props.editingAsset 
      ? this.props.editingAsset.symbol 
      : this.state.symbol;

    this.props.onUpdate({
      name:   this.state.name,
      symbol: this.state.symbol,
      value:  parseFloat(this.state.value),
      change: parseFloat(this.state.change)
    }, oldSymbol);

    this.setState({ name: '', symbol: '', value: '', change: '', error: '' });
  };

  render() {
    const isEditing = this.props.editingAsset !== null;

    return (
      <div>
        {/* title changes based on mode */}
        <h2>{isEditing ? '✏️ Edit Asset' : '➕ Add Asset'}</h2>

        {this.state.error && <p style={{ color: 'red' }}>{this.state.error}</p>}

        <form onSubmit={this.handleSubmit}>
          <input
            name="name"
            value={this.state.name}
            onChange={this.handleChange}
            placeholder="Name e.g. Apple"
          /><br/><br/>

          <input
            name="symbol"
            value={this.state.symbol}
            onChange={this.handleChange}
            placeholder="Symbol e.g. AAPL"
          /><br/><br/>

          <input
            name="value"
            value={this.state.value}
            onChange={this.handleChange}
            placeholder="Value e.g. 150"
            type="number"
          /><br/><br/>

          <input
            name="change"
            value={this.state.change}
            onChange={this.handleChange}
            placeholder="Change e.g. 2.5"
            type="number"
          /><br/><br/>

          <button type="submit">
            {isEditing ? 'Update Asset' : 'Add Asset'}
          </button>
        </form>
      </div>
    );
  }
}


function App() {
  const [assets, setAssets] = useState<Asset[]>([
    { name: "Apple",  symbol: "AAPL", value: 150,  change: 2.5  },
    { name: "Google", symbol: "GOOG", value: 2800, change: -1.2 },
  ]);

  // tracks which asset is being edited
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);

  const handleUpdate = (updatedAsset: Asset, oldSymbol: string) => {
    const exists = assets.find(a => a.symbol === oldSymbol);

    if (exists) {
      // EDIT — replace old asset with updated one
      setAssets(assets.map(a => a.symbol === oldSymbol ? updatedAsset : a));
    } else {
      // ADD — append new asset
      setAssets([...assets, updatedAsset]);
    }

    setEditingAsset(null); // clear editing mode
  };

  return (
    <div style={{ padding: '20px' }}>

      <PortfolioSummary assets={assets} />
      <hr/>

      <AssetEditor
        onUpdate={handleUpdate}
        editingAsset={editingAsset}
      />
      <hr/>

      <h2>All Assets</h2>
      {assets.map((asset) => (
        <div key={asset.symbol} style={{ marginBottom: '10px' }}>
          <b>{asset.name}</b> ({asset.symbol}) —
          ${asset.value} | {asset.change > 0 ? '+' : ''}{asset.change}%

          {/* EDIT BUTTON */}
          <button 
            onClick={() => setEditingAsset(asset)}
            style={{ marginLeft: '10px', color: 'blue' }}
          >
            ✏️ Edit
          </button>
        </div>
      ))}

    </div>
  );
}

export default App;
