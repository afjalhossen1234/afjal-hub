import React, { useState, useMemo } from 'react';
import { 
  Users, 
  Search, 
  ShieldCheck, 
  ShieldAlert, 
  UserCheck, 
  UserX, 
  Trash2, 
  Clock, 
  Mail, 
  CheckCircle2, 
  AlertTriangle,
  Lock,
  Eye,
  Filter
} from 'lucide-react';
import { useAdmin } from '../../../context/AdminContext';
import { ManagedUser } from '../../../types/admin';

export const UserManagement: React.FC = () => {
  const { managedUsers, updateUserRole, toggleUserStatus, deleteUser } = useAdmin();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedUser, setSelectedUser] = useState<ManagedUser | null>(null);

  const filteredUsers = useMemo(() => {
    return managedUsers.filter(u => {
      const matchSearch = u.fullName.toLowerCase().includes(search.toLowerCase()) ||
                          u.username.toLowerCase().includes(search.toLowerCase()) ||
                          u.email.toLowerCase().includes(search.toLowerCase());
      const matchRole = roleFilter === 'all' || u.role === roleFilter;
      const matchStatus = statusFilter === 'all' || u.status === statusFilter;
      return matchSearch && matchRole && matchStatus;
    });
  }, [managedUsers, search, roleFilter, statusFilter]);

  const handleDeleteRequestApproval = (u: ManagedUser) => {
    if (confirm(`Approve permanent account deletion request for @${u.username}? This will purge all user records, bookmarks and private builds.`)) {
      deleteUser(u.id);
      setSelectedUser(null);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="p-6 rounded-3xl glass-panel border border-cyan-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
            Access & Identity Governance
          </span>
          <h1 className="text-2xl font-black text-white mt-1">Platform User Management</h1>
          <p className="text-xs text-slate-400 mt-0.5">Control role-based privileges, review user activity, audit suspensions and handle deletion requests.</p>
        </div>

        {/* Security Shield Notice */}
        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-300">
          <Lock className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span className="text-[11px] font-mono">Zero-Knowledge: Passwords strictly encrypted</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-3 rounded-2xl glass-card flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, @username, email..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-cyan-300 focus:outline-none focus:border-cyan-400"
          >
            <option value="all">All Roles</option>
            <option value="admin">Admins</option>
            <option value="moderator">Moderators</option>
            <option value="developer">Developers</option>
            <option value="user">Regular Users</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-cyan-300 focus:outline-none focus:border-cyan-400"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="suspended">Suspended Only</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="rounded-2xl glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-[#040817] text-slate-400">
                <th className="py-3 px-4 font-semibold">User</th>
                <th className="py-3 px-4 font-semibold">Role</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold">Registered</th>
                <th className="py-3 px-4 font-semibold">Activity</th>
                <th className="py-3 px-4 font-semibold">Account Alerts</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredUsers.map(user => (
                <tr key={user.id} className="hover:bg-slate-900/40 text-slate-300 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={user.avatarUrl}
                        alt={user.fullName}
                        className="w-8 h-8 rounded-full object-cover border border-slate-700"
                      />
                      <div>
                        <span className="font-bold text-white block">{user.fullName}</span>
                        <span className="text-[11px] text-slate-400 font-mono">@{user.username} • {user.email}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={user.role}
                      onChange={(e) => updateUserRole(user.id, e.target.value as any)}
                      className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-[11px] text-cyan-300 font-bold focus:outline-none cursor-pointer"
                    >
                      <option value="user">User</option>
                      <option value="developer">Developer</option>
                      <option value="moderator">Moderator</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      user.status === 'active' 
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    }`}>
                      {user.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                    {user.joinedDate}
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-mono text-cyan-300">{user.activityCount} ops</span>
                    <span className="text-[10px] text-slate-500 block">Active {user.lastActive}</span>
                  </td>
                  <td className="py-3 px-4">
                    {user.deleteRequested ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        <AlertTriangle className="w-3 h-3" />
                        <span>Delete Requested</span>
                      </span>
                    ) : (
                      <span className="text-slate-500 text-[11px]">-</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => toggleUserStatus(user.id)}
                        className={`p-1.5 rounded-lg border transition-all ${
                          user.status === 'active'
                            ? 'bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border-slate-700'
                            : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        }`}
                        title={user.status === 'active' ? 'Suspend User Access' : 'Reactivate User Account'}
                      >
                        {user.status === 'active' ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                      </button>

                      <button
                        onClick={() => setSelectedUser(user)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-300 transition-colors"
                        title="View Full Profile Details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>

                      {user.deleteRequested && (
                        <button
                          onClick={() => handleDeleteRequestApproval(user)}
                          className="p-1.5 rounded-lg bg-rose-500/20 text-rose-300 hover:bg-rose-500/40 transition-colors"
                          title="Approve Delete Request"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Details Drawer / Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md" onClick={() => setSelectedUser(null)} />
          <div className="relative w-full max-w-md bg-[#060D20] border border-cyan-500/40 rounded-3xl shadow-2xl p-6 z-10">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <span className="text-xs font-bold text-cyan-400 uppercase font-mono">User Details Inspector</span>
              <button onClick={() => setSelectedUser(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <div className="text-center space-y-2">
              <img
                src={selectedUser.avatarUrl}
                alt={selectedUser.fullName}
                className="w-20 h-20 rounded-2xl object-cover border-2 border-cyan-400 mx-auto shadow-glow-cyan"
              />
              <h3 className="text-base font-bold text-white">{selectedUser.fullName}</h3>
              <p className="text-xs text-cyan-400 font-mono">@{selectedUser.username}</p>
              <p className="text-xs text-slate-400">{selectedUser.email}</p>
            </div>

            <div className="my-5 p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Account ID:</span>
                <span className="font-mono text-white">{selectedUser.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Security Clearance:</span>
                <span className="font-bold text-cyan-300 uppercase">{selectedUser.role}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Account State:</span>
                <span className="font-bold text-emerald-400 capitalize">{selectedUser.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Date Registered:</span>
                <span className="font-mono text-slate-300">{selectedUser.joinedDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Total Activity Counter:</span>
                <span className="font-mono text-white">{selectedUser.activityCount} actions</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Password Encryption:</span>
                <span className="font-mono text-emerald-400">Bcrypt Salted Hash (Hidden)</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => { toggleUserStatus(selectedUser.id); setSelectedUser(null); }}
                className="flex-1 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white"
              >
                {selectedUser.status === 'active' ? 'Suspend Account' : 'Reactivate Account'}
              </button>
              <button
                onClick={() => setSelectedUser(null)}
                className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
