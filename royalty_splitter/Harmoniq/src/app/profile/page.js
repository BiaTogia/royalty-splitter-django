"use client";
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '@/context/AppDataContext';
import { User, CreditCard, Shield, LogOut, Copy, Check, Camera, X } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/context/ToastContext';
import { useLanguage } from '@/context/LanguageContext';
import { authAPI, walletAPI } from '@/services/api';

export default function Profile() {
  const { user, logout, updateUser } = useAuth();
  const { balance, setBalance } = useAppData();
  const [copied, setCopied] = useState(false);
  const { addToast } = useToast();
  const { t } = useLanguage();
  const [withdrawing, setWithdrawing] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '' });
  const [uploadingPfp, setUploadingPfp] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');

  const handlePfpUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      addToast(t('profile.selectImage'), 'error');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      addToast(t('profile.imageTooLarge'), 'error');
      return;
    }

    setUploadingPfp(true);

    try {
      const updatedUser = await authAPI.updateProfileImage(file);
      // Update user context with new profile picture URL
      const userWithImage = { ...user, profile_image_url: updatedUser.profile_image_url };
      updateUser(userWithImage);
      addToast(t('profile.profilePictureUpdated'), 'success');
    } catch (err) {
      addToast(err.message || t('profile.uploadFailed'), 'error');
    } finally {
      setUploadingPfp(false);
    }
  };

  const handleRemovePfp = async () => {
    try {
      await authAPI.removeProfileImage();
      updateUser({ profile_image_url: null, profile_image: null });
      addToast(t('profile.profilePictureRemoved'), 'success');
    } catch (err) {
      addToast(err.message || t('profile.removeFailed'), 'error');
    }
  };

  const handleWithdraw = async () => {
    if (balance <= 0) return addToast(t('profile.noFunds'), "error");

    const val = withdrawAmount;
    if (!val) return addToast(t('profile.enterAmount') || 'Enter amount', 'error');
    const amt = parseFloat(val);
    if (isNaN(amt) || amt <= 0) return addToast(t('profile.invalidAmount') || 'Invalid amount', 'error');
    if (amt > balance) return addToast(t('profile.exceedsBalance') || 'Amount exceeds balance', 'error');

    try {
      setWithdrawing(true);
      addToast(t('profile.initiatingTransfer'), "info");
      const wallet = await walletAPI.getMyWallet();
      if (!wallet || !wallet.id) throw new Error('Wallet not found');
      const res = await walletAPI.withdraw(wallet.id, amt);
      if (res && typeof res.new_balance !== 'undefined') {
        setBalance(parseFloat(res.new_balance) || 0);
      } else {
        setBalance(prev => Math.max(0, prev - amt));
      }
      setWithdrawAmount('');
      addToast(res.message || t('profile.withdrawnSuccess') || 'Withdraw successful', 'success');
      if (res.blockchain) addToast(`${t('profile.transactionHash') || 'Tx'}: ${res.blockchain.txn_hash || res.blockchain}`, 'info');
    } catch (err) {
      console.error('Withdraw error:', err);
      addToast(err.message || t('profile.withdrawFailed') || 'Withdraw failed', 'error');
    } finally {
      setWithdrawing(false);
    }
  };

  const handleSaveChanges = () => {
    if (!formData.name.trim()) {
      return addToast(t('profile.nameEmpty'), "error");
    }

    if (!formData.email.trim()) {
      return addToast(t('profile.emailEmpty'), "error");
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      return addToast(t('profile.invalidEmail'), "error");
    }

    updateUser({ name: formData.name, email: formData.email });
    setEditMode(false);
    addToast(t('profile.profileUpdated'), "success");
  };

  const handleEditToggle = () => {
    if (!editMode) {
      setFormData({ name: user.name, email: user.email });
    }
    setEditMode(!editMode);
  };

  // Fake Wallet Address
  const walletAddress = "0x71C...92F";

  const handleCopy = () => {
    navigator.clipboard.writeText("0x71C7656EC7ab88b098defB751B7401B5f6d8976F");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 relative">
      {/* Subtle gradient orbs */}
      <div className="absolute top-10 right-10 w-80 h-80 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full opacity-10 blur-3xl animate-float"></div>
      <div className="absolute bottom-20 left-10 w-72 h-72 bg-gradient-to-r from-cyan-400 to-blue-400 rounded-full opacity-10 blur-3xl animate-float" style={{animationDelay: '1s'}}></div>

      {/* 🟢 HERO PROFILE CARD */}
      <div className="glass-panel p-8 rounded-2xl flex flex-col md:flex-row items-center gap-8 animate-fade-up relative z-10">
        {/* Avatar with Upload */}
        <div className="relative group">
        <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-neon-purple to-neon-cyan p-1 shadow-[0_0_30px_rgba(168,85,247,0.4)]">
            <div className="w-full h-full rounded-full bg-black flex items-center justify-center overflow-hidden">
              {user.profile_image_url ? (
                <img 
                  src={user.profile_image_url} 
                  alt="Profile" 
                  className="w-full h-full object-cover"
                />
              ) : (
            <User size={64} className="text-white" />
              )}
            </div>
          </div>
          
          {/* Upload Overlay */}
          <label className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
            <input
              type="file"
              accept="image/*"
              onChange={handlePfpUpload}
              className="hidden"
              disabled={uploadingPfp}
            />
            {uploadingPfp ? (
              <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Camera size={32} className="text-white" />
            )}
          </label>

          {/* Remove Button */}
          {user.profile_image_url && (
            <button
              onClick={handleRemovePfp}
              className="absolute -top-1 -right-1 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
              title={t('profile.removePhoto')}
            >
              <X size={16} className="text-white" />
            </button>
          )}
        </div>
        
        <div className="text-center md:text-left flex-grow">
          <h1 className="text-3xl font-bold text-white">{user.name}</h1>
          <p className="text-gray-300">{user.email}</p>
          <div className="mt-4 inline-flex items-center gap-3 px-4 py-2 rounded-lg bg-white/5 border border-white/10">
            <span className="text-gray-300 text-sm">{t('profile.wallet')}:</span>
            <span className="text-neon-cyan font-mono text-sm">{walletAddress}</span>
            <button onClick={handleCopy} className="text-gray-300 hover:text-white transition-colors">
              {copied ? <Check size={16} className="text-green-400" /> : <Copy size={16} />}
            </button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-4 items-center md:items-start">
          <div className="text-center md:text-right">
            <p className="text-xs text-gray-300 uppercase">{t('profile.availableBalance')}</p>
            <p className="text-2xl font-bold text-neon-cyan">${balance.toFixed(2)}</p>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <input
              type="number"
              step="0.01"
              min="0"
              placeholder={t('profile.enterAmount') || 'Amount'}
              value={withdrawAmount}
              onChange={(e) => setWithdrawAmount(e.target.value)}
              className="w-32 bg-black/40 border border-white/10 rounded-lg p-2 text-white focus:border-neon-purple outline-none"
            />
            <button
              onClick={handleWithdraw}
              disabled={withdrawing || balance === 0}
              className="px-6 py-2 bg-gradient-to-r from-neon-purple to-neon-cyan text-white font-bold rounded-lg hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all disabled:opacity-50 disabled:cursor-not-allowed w-full md:w-auto"
            >
              {withdrawing ? t('profile.processing') : t('profile.withdraw')}
            </button>
          </div>
        </div>
      </div>

      {/* 🟢 SETTINGS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8 relative z-10">
        
        {/* Account Details */}
        <div className="glass-panel p-6 rounded-xl animate-fade-up" style={{ animationDelay: '0.1s' }}>
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <User className="text-neon-purple" size={20} /> {t('profile.accountDetails')}
            </h3>
            <button
              onClick={handleEditToggle}
              className="text-xs px-3 py-1 rounded-lg border border-neon-purple/50 text-neon-purple hover:bg-neon-purple/10 transition-all"
            >
              {editMode ? t('profile.cancel') : t('profile.edit')}
            </button>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-xs text-gray-300 uppercase font-bold">{t('profile.displayName')}</label>
              <input
                type="text"
                value={editMode ? formData.name : user.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                disabled={!editMode}
                className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white mt-1 focus:border-neon-purple outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>
            <div>
              <label className="text-xs text-gray-300 uppercase font-bold">{t('profile.email')}</label>
              <input
                type="email"
                value={editMode ? formData.email : user.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                disabled={!editMode}
                className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white mt-1 focus:border-neon-purple outline-none disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-black/20 disabled:text-gray-400"
              />
            </div>
            {editMode && (
              <button
                onClick={handleSaveChanges}
                className="w-full py-3 bg-gradient-to-r from-neon-purple to-neon-cyan text-white font-bold rounded-lg hover:shadow-[0_0_20px_rgba(168,85,247,0.4)] transition-all"
              >
                {t('profile.saveChanges')}
              </button>
            )}
          </div>
        </div>

        {/* Payment & Security */}
        <div className="space-y-6 animate-fade-up" style={{ animationDelay: '0.2s' }}>
          
          <div className="glass-panel p-6 rounded-xl">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <CreditCard className="text-neon-cyan" size={20} /> {t('profile.payoutMethod')}
            </h3>
            <div className="flex items-center justify-between p-3 rounded-lg border border-neon-cyan/30 bg-neon-cyan/5">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-neon-cyan flex items-center justify-center text-black font-bold">Ξ</div>
                <div>
                  <p className="text-sm font-bold text-white">{t('profile.ethereumMainnet')}</p>
                  <p className="text-xs text-neon-cyan font-semibold">{t('profile.connected')}</p>
                </div>
              </div>
              <button className="text-xs text-gray-300 hover:text-white transition-colors">{t('profile.change')}</button>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-xl border border-red-900/30">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Shield className="text-red-500" size={20} /> {t('profile.dangerZone')}
            </h3>
            <p className="text-sm text-gray-300 mb-4">{t('profile.dangerWarning')}</p>
            <button
              onClick={logout}
              className="w-full py-3 border border-red-500/50 text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-lg transition-all font-semibold"
            >
              {t('profile.signOut')}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
