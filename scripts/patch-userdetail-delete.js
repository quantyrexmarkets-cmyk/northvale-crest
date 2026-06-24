import fs from 'fs';

const FILE = 'src/pages/admin/AdminUserDetail.jsx';
let src = fs.readFileSync(FILE, 'utf8');

if (src.includes('showDeleteModal')) {
  console.log('• Already patched');
  process.exit(0);
}

// 1) Add useNavigate import
src = src.replace(
  /import \{ useParams, Link \} from 'react-router-dom';/,
  `import { useParams, Link, useNavigate } from 'react-router-dom';`
);

// 2) Add navigate hook at the top of the component (after useParams)
src = src.replace(
  /const \{ id \} = useParams\(\);/,
  `const { id } = useParams();
  const navigate = useNavigate();`
);

// 3) Add new state declarations after showKycModal state
src = src.replace(
  /const \[showKycModal, setShowKycModal\] = useState\(false\);/,
  `const [showKycModal, setShowKycModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteEmailInput, setDeleteEmailInput] = useState('');`
);

// 4) Add handleDelete function before the return statement
// We insert it right after handleSuspend
src = src.replace(
  /const handleSuspend = async \(\) => \{[\s\S]*?\} catch \(e\) \{ alert\(e\.message\); \}\s*\};/,
  (match) => {
    return match + `

  const handleDelete = async () => {
    if (deleteEmailInput.trim().toLowerCase() !== user.email.toLowerCase()) {
      alert('Email does not match');
      return;
    }
    setBusy(true);
    try {
      await admin.deleteUser(user.id, deleteEmailInput.trim().toLowerCase());
      navigate('/admin/users');
    } catch (e) {
      alert(e.message);
      setBusy(false);
    }
  };`;
  }
);

// 5) Add the Delete button after the Suspend button
// Find the suspend button block and add delete after it
src = src.replace(
  /(\{user\.status === 'active' \? <><UserX className="w-3\.5 h-3\.5" \/> Suspend<\/> : <><UserCheck className="w-3\.5 h-3\.5" \/> Reactivate<\/>\}\s*<\/button>)/,
  `$1
            {user.role !== 'admin' && (
              <button
                onClick={() => setShowDeleteModal(true)}
                className="px-4 py-2.5 bg-red-500/15 text-red-400 hover:bg-red-500/25 border border-red-500/30 text-[10px] font-bold tracking-[0.2em] uppercase rounded flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            )}`
);

// 6) Add the delete modal right before the closing </div> of the component
// Find the last </AnimatePresence> before </div>
src = src.replace(
  /(\{\/\* KYC modal \*\/\}\s*<AnimatePresence>[\s\S]*?<\/AnimatePresence>)\s*<\/div>\s*\);/,
  `$1

      {/* Delete user modal */}
      <AnimatePresence>
        {showDeleteModal && (
          <Modal onClose={() => !busy && setShowDeleteModal(false)} title="Permanently Delete User">
            <div className="space-y-4">
              <div className="bg-red-500/10 border border-red-500/30 rounded p-3">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-red-400 text-xs font-bold tracking-wide">This cannot be undone</p>
                    <p className="text-cream/60 text-[11px] mt-1 leading-relaxed">
                      All data for <span className="text-cream font-mono">{user.email}</span> will be permanently deleted:
                      accounts, transactions, KYC docs, notifications, linked banks, loans — everything.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-cream/40 text-[10px] tracking-[0.2em] uppercase font-bold">
                  Type the email to confirm
                </label>
                <input
                  type="email"
                  value={deleteEmailInput}
                  onChange={(e) => setDeleteEmailInput(e.target.value)}
                  placeholder={user.email}
                  autoComplete="off"
                  className="w-full mt-1 bg-cream/5 border border-cream/10 focus:border-red-500/40 rounded p-3 text-cream text-sm focus:outline-none font-mono"
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => { setShowDeleteModal(false); setDeleteEmailInput(''); }}
                  disabled={busy}
                  className="flex-1 py-3 text-cream/60 hover:text-cream text-xs font-bold tracking-[0.2em] uppercase"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  disabled={busy || deleteEmailInput.trim().toLowerCase() !== user.email.toLowerCase()}
                  className="flex-1 py-3 bg-red-500 hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold tracking-[0.2em] uppercase rounded"
                >
                  {busy ? 'Deleting...' : 'Delete Forever'}
                </button>
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );`
);

fs.writeFileSync(FILE, src);
console.log('✅ AdminUserDetail patched with Delete User button');
