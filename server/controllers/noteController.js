let notes = [];
let id = 1;

exports.createNote = (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ message: "Title and content are required" });
  }
  const note = { id: id++, title, content };
  notes.push(note);

  res.status(201).json({ success: true, note });
};

exports.getNotes = (req, res) => {
  res.json({ success: true, notes });
};

exports.getNoteById = (req, res) => {
  const note = notes.find(n => n.id == req.params.id);
  if (!note) return res.status(404).json({ message: "Note not found" });

  res.json({ success: true, note });
};

exports.updateNote = (req, res) => {
  const note = notes.find(n => n.id == req.params.id);
  if (!note) return res.status(404).json({ message: "Note not found" });

  note.title = req.body.title || note.title;
  note.content = req.body.content || note.content;

  res.json({ success: true, note });
};

exports.deleteNote = (req, res) => {
  const note = notes.find(n => n.id == req.params.id);
if (!note)
   return res.status(404).json({ message: "Note not found" });
  notes = notes.filter(n => n.id != req.params.id);
  res.json({ success: true, message: "Note deleted" });
};