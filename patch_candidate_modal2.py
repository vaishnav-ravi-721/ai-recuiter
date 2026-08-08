import re
with open('src/components/CandidatePreviewModal.tsx', 'r') as f:
    code = f.read()

# Add isManualAdd prop
code = code.replace("interface CandidatePreviewModalProps {", "interface CandidatePreviewModalProps {\n  isManualAdd?: boolean;")
code = code.replace("export const CandidatePreviewModal: React.FC<CandidatePreviewModalProps> = ({ data, onClose, onSave }) => {", "export const CandidatePreviewModal: React.FC<CandidatePreviewModalProps> = ({ data, onClose, onSave, isManualAdd }) => {")

# Update isEditing state
code = code.replace("const [isEditing, setIsEditing] = useState(false);", "const [isEditing, setIsEditing] = useState(isManualAdd || false);")

# Update Edit button visibility
old_edit_button = """          <div className="flex items-center gap-2">
            <button 
              onClick={() => setIsEditing(!isEditing)}
              className={`p-2 rounded-xl transition-colors ${
                isEditing 
                  ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300' 
                  : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100 dark:hover:bg-neutral-800'
              }`}
              title="Edit"
            >
              <Edit2 className="w-5 h-5" />
            </button>"""

new_edit_button = """          <div className="flex items-center gap-2">
            {!isManualAdd && <button 
              onClick={() => setIsEditing(!isEditing)}
              className={`p-2 rounded-xl transition-colors ${
                isEditing 
                  ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300' 
                  : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100 dark:hover:bg-neutral-800'
              }`}
              title="Edit"
            >
              <Edit2 className="w-5 h-5" />
            </button>}"""

code = code.replace(old_edit_button, new_edit_button)

# Update Start Interview button visibility
old_start_button = """          <button 
            onClick={async () => {"""

new_start_button = """          {!isManualAdd && <button 
            onClick={async () => {"""

old_start_end = """              showAlert({ title: 'Interview Link Sent', message: `An email has been sent to ${editedData.email} with the interview link. You can now join the interview from the Sidebar.`, type: 'success' });
            }}
            className="px-4 py-2 font-medium text-sm bg-indigo-100 hover:bg-indigo-200 text-indigo-700 dark:bg-indigo-900/40 dark:hover:bg-indigo-900/60 dark:text-indigo-300 rounded-xl transition-colors"
          >
            Start Interview
          </button>"""

new_start_end = """              showAlert({ title: 'Interview Link Sent', message: `An email has been sent to ${editedData.email} with the interview link. You can now join the interview from the Sidebar.`, type: 'success' });
            }}
            className="px-4 py-2 font-medium text-sm bg-indigo-100 hover:bg-indigo-200 text-indigo-700 dark:bg-indigo-900/40 dark:hover:bg-indigo-900/60 dark:text-indigo-300 rounded-xl transition-colors"
          >
            Start Interview
          </button>}"""

code = code.replace(old_start_button, new_start_button)
code = code.replace(old_start_end, new_start_end)

with open('src/components/CandidatePreviewModal.tsx', 'w') as f:
    f.write(code)
