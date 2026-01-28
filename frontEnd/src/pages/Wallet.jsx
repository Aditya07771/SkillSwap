import { useState, useEffect } from 'react';
import { ArrowUpRight, ArrowDownLeft, Gift, RefreshCw } from 'lucide-react';
import { walletAPI } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Card from '../components/Common/Card';
import Badge from '../components/Common/Badge';
import Loader from '../components/Common/Loader';
import { format } from 'date-fns';
// import './Wallet.css';

const Wallet = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWalletData();
  }, []);

  const fetchWalletData = async () => {
    try {
      const [summaryRes, transactionsRes] = await Promise.all([
        walletAPI.getSummary(),
        walletAPI.getTransactions({ limit: 20 }),
      ]);
      setSummary(summaryRes.data.data);
      setTransactions(transactionsRes.data.data);
    } catch (error) {
      console.error('Failed to fetch wallet data');
    } finally {
      setLoading(false);
    }
  };

  const getTransactionIcon = (type) => {
    switch (type) {
      case 'earn': return <ArrowDownLeft size={20} className="icon-earn" />;
      case 'spend': return <ArrowUpRight size={20} className="icon-spend" />;
      case 'bonus': return <Gift size={20} className="icon-bonus" />;
      case 'refund': return <RefreshCw size={20} className="icon-refund" />;
      default: return null;
    }
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div className="wallet-page">
      <header className="page-header">
        <h1>💰 Wallet</h1>
        <p>Track your credits and transactions</p>
      </header>

      <div className="wallet-overview">
        <Card className="balance-card">
          <span className="balance-label">Current Balance</span>
          <span className="balance-value">{user?.credits}</span>
          <span className="balance-unit">credits</span>
        </Card>

        <div className="wallet-stats">
          <Card className="wallet-stat">
            <ArrowDownLeft size={24} className="icon-earn" />
            <div>
              <span className="wallet-stat-value">{summary?.earned || 0}</span>
              <span className="wallet-stat-label">Total Earned</span>
            </div>
          </Card>
          <Card className="wallet-stat">
            <ArrowUpRight size={24} className="icon-spend" />
            <div>
              <span className="wallet-stat-value">{summary?.spent || 0}</span>
              <span className="wallet-stat-label">Total Spent</span>
            </div>
          </Card>
          <Card className="wallet-stat">
            <Gift size={24} className="icon-bonus" />
            <div>
              <span className="wallet-stat-value">{summary?.bonus || 0}</span>
              <span className="wallet-stat-label">Bonus Credits</span>
            </div>
          </Card>
        </div>
      </div>

      <Card className="transactions-card">
        <h2>Transaction History</h2>
        
        {transactions.length === 0 ? (
          <p className="no-transactions">No transactions yet</p>
        ) : (
          <div className="transactions-list">
            {transactions.map((tx) => (
              <div key={tx._id} className="transaction-item">
                <div className="transaction-icon">
                  {getTransactionIcon(tx.type)}
                </div>
                <div className="transaction-info">
                  <span className="transaction-reason">
                    {tx.description || tx.reason.replace(/_/g, ' ')}
                  </span>
                  <span className="transaction-date">
                    {format(new Date(tx.createdAt), 'MMM d, yyyy h:mm a')}
                  </span>
                </div>
                <div className="transaction-amount">
                  <span className={tx.type === 'spend' ? 'negative' : 'positive'}>
                    {tx.type === 'spend' ? '-' : '+'}{Math.abs(tx.amount)}
                  </span>
                  <Badge variant={tx.type === 'spend' ? 'danger' : 'success'} size="sm">
                    {tx.type}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default Wallet;