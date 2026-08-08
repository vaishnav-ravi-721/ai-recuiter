import re
with open('src/components/CandidatePreviewModal.tsx', 'r') as f:
    code = f.read()

# Add isManualAdd prop
code = code.replace("interface CandidatePreviewModalProps {\n  data: any;", "interface CandidatePreviewModalProps {\n  isManualAdd?: boolean;\n  data: any;")
code = code.replace("export const CandidatePreviewModal: React.FC<CandidatePreviewModalProps> = ({ data, onClose, onSave }) => {", "export const CandidatePreviewModal: React.FC<CandidatePreviewModalProps> = ({ data, onClose, onSave, isManualAdd }) => {")

# Update isEditing state
code = code.replace("const [isEditing, setIsEditing] = useState(false);", "const [isEditing, setIsEditing] = useState(isManualAdd || false);")

# Update Edit button visibility
old_edit_button = """            <button 
              onClick={() => setIsEditing(!isEditing)} 
              className={`p-2 rounded-xl transition-colors ${
                isDarkMode ? 'text-neutral-400 hover:text-white hover:bg-neutral-800' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
              } ${isEditing ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400' : ''}`}
              title={isEditing ? 'Stop Editing' : 'Edit'}
            >
              {isEditing ? <Check className="w-5 h-5" /> : <Edit2 className="w-5 h-5" />}
            </button>"""

new_edit_button = """            {!isManualAdd && <button 
              onClick={() => setIsEditing(!isEditing)} 
              className={`p-2 rounded-xl transition-colors ${
                isDarkMode ? 'text-neutral-400 hover:text-white hover:bg-neutral-800' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
              } ${isEditing ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400' : ''}`}
              title={isEditing ? 'Stop Editing' : 'Edit'}
            >
              {isEditing ? <Check className="w-5 h-5" /> : <Edit2 className="w-5 h-5" />}
            </button>}"""

code = code.replace(old_edit_button, new_edit_button)

with open('src/components/CandidatePreviewModal.tsx', 'w') as f:
    f.write(code)
