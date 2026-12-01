import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { CROPS } from '../constants/crops';
import TenderCard from '../components/TenderCard';

export default function AdminDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('tenders'); // 'tenders' or 'admins'
    const fileInputRef = useRef(null);

    // Tenders State
    const [tenders, setTenders] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [selectedCrop, setSelectedCrop] = useState('');
    const [customCrop, setCustomCrop] = useState('');
    const [duration, setDuration] = useState('');
    const [existingImageURL, setExistingImageURL] = useState('');
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState('');

    // Admins State
    const [admins, setAdmins] = useState([]);
    const [newAdmin, setNewAdmin] = useState({ fullName: '', phone: '', password: '' });

    useEffect(() => {
        fetchTenders();
        fetchAdmins();
    }, []);

    const fetchTenders = async () => {
        try {
            const { data } = await api.get('/public/tenders', {
                params: { _t: Date.now() }
            });
            setTenders(Array.isArray(data) ? data : (data.tenders || []));
        } catch (error) {
            console.error('Failed to fetch tenders', error);
        }
    };

    const fetchAdmins = async () => {
        try {
            const { data } = await api.get('/admin/users');
            setAdmins(data);
        } catch (error) {
            console.error('Failed to fetch admins', error);
        }
    };

    const handleLogout = () => {
        if (logout) logout();
        navigate('/login', { replace: true });
    };

    const isCustomCrop = selectedCrop === '__custom__';
    const activeCropName = isCustomCrop ? customCrop.trim() : selectedCrop;

    const resetTenderForm = () => {
        setEditingId(null);
        setSelectedCrop('');
        setCustomCrop('');
        setDuration('');
        setExistingImageURL('');
        setImageFile(null);
        setImagePreview('');
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleCropSelectChange = (value) => {
        setSelectedCrop(value);
        if (editingId && value !== '__custom__' && !imageFile) {
            setExistingImageURL('');
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
    };

    const handleStartEdit = (tender) => {
        setEditingId(tender.PostID);
        if (CROPS?.includes(tender.CropName)) {
            setSelectedCrop(tender.CropName);
            setCustomCrop('');
        } else {
            setSelectedCrop('__custom__');
            setCustomCrop(tender.CropName);
        }
        setDuration(String(tender.ExpectedDurationDays));
        setExistingImageURL(tender.ImageURL || '');
        setImageFile(null);
        setImagePreview('');
        if (fileInputRef.current) fileInputRef.current.value = '';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // --- Action Handlers ---
    const handleSaveTender = async (e) => {
        e.preventDefault();
        if (!activeCropName || !duration) return;

        try {
            const formData = new FormData();
            formData.append('cropName', activeCropName);
            formData.append('expectedDurationDays', String(Number(duration)));

            if (imageFile) {
                formData.append('image', imageFile);
            } else if (editingId && existingImageURL) {
                formData.append('imageURL', existingImageURL);
            } else {
                const imageFilename = activeCropName.toLowerCase().replace(/\s+/g, '-');
                formData.append('imageURL', `/crops/${imageFilename}.jpg`);
            }

            if (editingId) {
                await api.put(`/admin/tenders/${editingId}`, formData);
                alert('Tender updated successfully.');
            } else {
                await api.post('/admin/tenders', formData);
            }

            resetTenderForm();
            fetchTenders();
        } catch (error) {
            alert(error.response?.data?.message || 'Error saving tender. Check that your backend server is running.');
        }
    };

    const handleDeleteTender = async (id) => {
        if (!window.confirm('Delete this tender?')) return;
        try {
            await api.delete(`/admin/tenders/${id}`);
            setTenders((prev) => prev.filter((t) => t.PostID !== id));
            if (editingId === id) resetTenderForm();
            fetchTenders();
        } catch (error) {
            alert(error.response?.data?.message || 'Error deleting tender');
        }
    };

    const handleAddAdmin = async (e) => {
        e.preventDefault();
        try {
            await api.post('/admin/users', newAdmin);
            setNewAdmin({ fullName: '', phone: '', password: '' });
            fetchAdmins();
            alert('Marketing admin created successfully.');
        } catch (error) {
            alert(error.response?.data?.message || 'Error adding admin');
        }
    };

    const handleRemoveAdmin = async (id) => {
        if (!window.confirm('Are you sure you want to revoke this admin access?')) return;
        try {
            await api.delete(`/admin/users/${id}`);
            fetchAdmins();
        } catch (error) {
            alert(error.response?.data?.message || 'Error removing admin');
        }
    };

    const previewImageURL =
        imagePreview ||
        (editingId && existingImageURL) ||
        (activeCropName ? `/crops/${activeCropName.toLowerCase().replace(/\s+/g, '-')}.jpg` : null);

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="mb-6 border-b border-gray-200">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h1 className="text-4xl font-serif text-gray-900 mb-2">
                            Manage {activeTab === 'tenders' ? 'tenders' : 'admins'}
                        </h1>
                        <p className="text-gray-500 mb-6">
                            {activeTab === 'tenders'
                                ? 'Tenders posted here appear on the public landing page. Registrations and applications are reviewed in the CRM.'
                                : 'Manage personnel with access to the marketing dashboard.'}
                        </p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                    >
                        <LogOut className="h-4 w-4" />
                        Log out
                    </button>
                </div>

                {/* Tab Switcher */}
                <div className="flex space-x-6">
                    <button
                        onClick={() => setActiveTab('tenders')}
                        className={`pb-3 font-semibold text-sm uppercase tracking-wide transition-colors ${activeTab === 'tenders' ? 'border-b-2 border-green-800 text-green-900' : 'text-gray-500 hover:text-gray-800 border-b-2 border-transparent'}`}
                    >
                        Tenders
                    </button>
                    <button
                        onClick={() => setActiveTab('admins')}
                        className={`pb-3 font-semibold text-sm uppercase tracking-wide transition-colors ${activeTab === 'admins' ? 'border-b-2 border-green-800 text-green-900' : 'text-gray-500 hover:text-gray-800 border-b-2 border-transparent'}`}
                    >
                        Personnel
                    </button>
                </div>
            </div>

            {activeTab === 'tenders' ? (
                /* --- TENDERS TAB --- */
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h2 className="text-xl font-bold text-gray-900 mb-2">
                            {editingId ? 'Edit tender' : 'Post a tender'}
                        </h2>
                        <p className="text-sm text-gray-500 mb-6">
                            Pick a crop from the list or choose "+ Add a new crop" to upload a custom crop and photo.
                        </p>

                        <form onSubmit={handleSaveTender} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-2">Crop</label>
                                    <select
                                        value={selectedCrop}
                                        onChange={(e) => handleCropSelectChange(e.target.value)}
                                        className="w-full border-gray-300 rounded-lg shadow-sm focus:border-green-800 focus:ring-green-800"
                                        required
                                    >
                                        <option value="">Select a crop...</option>
                                        {CROPS?.map(c => <option key={c} value={c}>{c}</option>)}
                                        <option value="__custom__">+ Add a new crop...</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-2">Duration (Days)</label>
                                    <input
                                        type="number"
                                        value={duration}
                                        onChange={(e) => setDuration(e.target.value)}
                                        placeholder="e.g. 95"
                                        className="w-full border-gray-300 rounded-lg shadow-sm focus:border-green-800 focus:ring-green-800"
                                        required
                                    />
                                </div>
                            </div>

                            {isCustomCrop && (
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-2">
                                        New Crop Name
                                    </label>
                                    <input
                                        type="text"
                                        value={customCrop}
                                        onChange={(e) => setCustomCrop(e.target.value)}
                                        placeholder="e.g. Garlic, French Beans, Chillies"
                                        className="w-full border-gray-300 rounded-lg shadow-sm focus:border-green-800 focus:ring-green-800"
                                        required
                                    />
                                </div>
                            )}

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-2">
                                    Crop Photo {isCustomCrop ? '(Recommended for new crops)' : '(Optional — overrides default)'}
                                </label>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                    className="block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-900 hover:file:bg-green-100"
                                />
                            </div>

                            <div className="flex items-center gap-3 pt-2">
                                <button type="submit" className="bg-amber-500 hover:bg-amber-600 text-white font-bold py-2 px-6 rounded-lg shadow-sm transition-colors">
                                    {editingId ? 'Save changes' : '⊕ Publish tender'}
                                </button>
                                {editingId && (
                                    <button
                                        type="button"
                                        onClick={resetTenderForm}
                                        className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2 px-4 rounded-lg transition-colors"
                                    >
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </form>

                        <div className="mt-10">
                            <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-4">Posted Tenders</h2>
                            <div className="space-y-4">
                                {tenders.length === 0 ? (
                                    <p className="text-gray-500 text-sm">No active tenders.</p>
                                ) : (
                                    tenders.map(tender => (
                                        <div key={tender.PostID} className="flex items-center justify-between bg-gray-50 p-4 rounded-xl border border-gray-100">
                                            <div className="flex items-center space-x-4">
                                                <img src={tender.ImageURL} alt={tender.CropName} className="w-12 h-12 object-cover rounded-lg bg-gray-200" />
                                                <div>
                                                    <h3 className="font-bold text-gray-900">{tender.CropName}</h3>
                                                    <p className="text-xs text-gray-500">{tender.ExpectedDurationDays} days duration</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => handleStartEdit(tender)}
                                                    className="text-green-800 hover:bg-green-100 text-sm font-bold bg-white border border-green-200 px-3 py-1 rounded-md"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteTender(tender.PostID)}
                                                    className="text-red-600 hover:bg-red-100 text-sm font-bold bg-white border border-red-200 px-3 py-1 rounded-md"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    <div>
                        <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-4">Live Preview</h2>
                        <div className="opacity-95 pointer-events-none">
                            <TenderCard
                                key={previewImageURL || 'empty'}
                                image={previewImageURL}
                                title={activeCropName || 'Select a crop'}
                                days={duration}
                                className="h-[400px]"
                            />
                        </div>
                    </div>
                </div>
            ) : (
                /* --- ADMINS TAB --- */
                <div className="space-y-8">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 max-w-4xl">
                        <h2 className="text-xl font-bold text-gray-900 mb-6">Add New Marketing Admin</h2>
                        <form onSubmit={handleAddAdmin} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-2">Full Name</label>
                                <input type="text" value={newAdmin.fullName} onChange={e => setNewAdmin({ ...newAdmin, fullName: e.target.value })} className="w-full border-gray-300 rounded-lg shadow-sm focus:border-green-800" required />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-2">Phone</label>
                                <input type="text" value={newAdmin.phone} onChange={e => setNewAdmin({ ...newAdmin, phone: e.target.value })} placeholder="0712345678" className="w-full border-gray-300 rounded-lg shadow-sm focus:border-green-800" required />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-2">Password</label>
                                <input type="password" value={newAdmin.password} onChange={e => setNewAdmin({ ...newAdmin, password: e.target.value })} className="w-full border-gray-300 rounded-lg shadow-sm focus:border-green-800" required />
                            </div>
                            <div>
                                <button type="submit" className="w-full bg-green-900 hover:bg-green-950 text-white font-bold py-2 px-6 rounded-lg transition-colors">
                                    + Add Admin
                                </button>
                            </div>
                        </form>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 max-w-4xl">
                        <h2 className="text-xl font-bold text-gray-900 mb-6">Active Personnel</h2>
                        <div className="overflow-hidden border border-gray-200 rounded-lg">
                            <table className="w-full text-left bg-white">
                                <thead className="bg-gray-50 border-b border-gray-200">
                                    <tr>
                                        <th className="py-3 px-4 text-xs font-bold text-gray-500 uppercase tracking-wide">Name</th>
                                        <th className="py-3 px-4 text-xs font-bold text-gray-500 uppercase tracking-wide">Phone</th>
                                        <th className="py-3 px-4 text-xs font-bold text-gray-500 uppercase tracking-wide text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {admins.map(a => (
                                        <tr key={a.FarmerID} className="hover:bg-gray-50 transition-colors">
                                            <td className="py-4 px-4 font-semibold text-gray-900">{a.FullName}</td>
                                            <td className="py-4 px-4 text-gray-600">{a.Phone}</td>
                                            <td className="py-4 px-4 text-right">
                                                {user?.id === a.FarmerID ? (
                                                    <span className="bg-green-50 text-green-700 border border-green-200 text-xs font-bold px-3 py-1 rounded-md">
                                                        Current User
                                                    </span>
                                                ) : (
                                                    <button onClick={() => handleRemoveAdmin(a.FarmerID)} className="text-red-600 hover:bg-red-50 font-bold px-3 py-1 rounded-md text-sm transition-colors border border-transparent hover:border-red-200">
                                                        Revoke Access
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}