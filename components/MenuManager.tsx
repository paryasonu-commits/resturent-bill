import React, { useState, useEffect } from 'react';
import { MenuItem } from '../types';
import { StorageService } from '../services/storage';
import { Plus, Trash2, Edit2, Search, Tag, IndianRupee } from 'lucide-react';

export const MenuManager: React.FC = () => {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [newItem, setNewItem] = useState<Partial<MenuItem>>({ name: '', price: 0, category: 'General' });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    setItems(StorageService.getMenu());
  }, []);

  const handleSaveItem = () => {
    if (!newItem.name || !newItem.price) return;

    let updatedItems;
    if (editingId) {
      updatedItems = items.map((item) =>
        item.id === editingId ? { ...item, ...newItem } as MenuItem : item
      );
      setEditingId(null);
    } else {
      const item: MenuItem = {
        id: Date.now().toString(),
        name: newItem.name,
        price: Number(newItem.price),
        category: newItem.category || 'General',
      };
      updatedItems = [...items, item];
    }
    
    setItems(updatedItems);
    StorageService.saveMenu(updatedItems);
    setNewItem({ name: '', price: 0, category: 'General' });
  };

  const handleEdit = (item: MenuItem) => {
    setNewItem(item);
    setEditingId(item.id);
    // Scroll to top to see edit form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this item?')) {
      const updatedItems = items.filter((item) => item.id !== id);
      setItems(updatedItems);
      StorageService.saveMenu(updatedItems);
    }
  };

  const filteredItems = items.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    item.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto pb-24 md:pb-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Menu Management</h2>

      {/* Add/Edit Form */}
      <div className="bg-white p-5 rounded-xl shadow-sm mb-8 border border-gray-200">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-gray-800">
            {editingId ? <Edit2 size={20} className="text-orange-500"/> : <Plus size={20} className="text-green-500"/>}
            {editingId ? 'Edit Item' : 'Add New Item'}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 items-start">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Item Name</label>
            <input
              type="text"
              value={newItem.name}
              onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
              className="block w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none transition"
              placeholder="e.g. Masala Dosa"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Category</label>
            <input
              type="text"
              value={newItem.category}
              onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
              className="block w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none transition"
              placeholder="e.g. South Indian"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Price (₹)</label>
            <input
              type="number"
              value={newItem.price || ''}
              onChange={(e) => setNewItem({ ...newItem, price: parseFloat(e.target.value) })}
              className="block w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none transition"
              placeholder="0.00"
            />
          </div>
          <div className="flex flex-col gap-2 mt-1">
             <label className="invisible block text-xs font-bold mb-1">Action</label>
            <button
                onClick={handleSaveItem}
                className={`flex items-center justify-center gap-2 px-4 py-2.5 text-white rounded-lg font-semibold transition shadow-md active:scale-95 ${
                editingId ? 'bg-orange-500 hover:bg-orange-600' : 'bg-green-600 hover:bg-green-700'
                }`}
            >
                {editingId ? 'Update Item' : 'Add Item'}
            </button>
            {editingId && (
                <button 
                    onClick={() => { setEditingId(null); setNewItem({ name: '', price: 0, category: 'General' }); }}
                    className="text-gray-500 text-xs text-center hover:underline"
                >
                    Cancel Edit
                </button>
            )}
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-3 text-gray-400" size={20} />
        <input
            type="text"
            placeholder="Search your menu items..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white"
        />
      </div>

      {/* Grid View */}
      {filteredItems.length === 0 ? (
           <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-300">
              <div className="bg-gray-100 p-4 rounded-full inline-block mb-3">
                 <Tag size={32} className="text-gray-400"/>
              </div>
              <p className="text-gray-500 font-medium">No items found.</p>
              <p className="text-gray-400 text-sm">Add items above to build your menu.</p>
           </div>
      ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredItems.map((item) => (
                <div key={item.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex flex-col hover:shadow-md transition">
                    <div className="flex justify-between items-start mb-2">
                        <div className="flex-1">
                            <h4 className="font-bold text-gray-800 text-lg">{item.name}</h4>
                            <span className="inline-block bg-blue-50 text-blue-600 text-xs px-2 py-0.5 rounded mt-1 font-medium">
                                {item.category}
                            </span>
                        </div>
                        <div className="bg-green-50 text-green-700 font-bold px-3 py-1 rounded-lg text-lg flex items-center">
                            <IndianRupee size={14} className="mr-0.5"/> {item.price}
                        </div>
                    </div>
                    
                    <div className="mt-auto pt-4 flex gap-3 border-t border-gray-50">
                        <button 
                            onClick={() => handleEdit(item)}
                            className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 font-medium text-sm transition"
                        >
                            <Edit2 size={16} /> Edit
                        </button>
                        <button 
                            onClick={() => handleDelete(item.id)}
                            className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 font-medium text-sm transition"
                        >
                            <Trash2 size={16} /> Delete
                        </button>
                    </div>
                </div>
            ))}
          </div>
      )}
    </div>
  );
};