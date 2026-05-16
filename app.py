import os
from flask import Flask, render_template, request, jsonify, redirect, url_for
from werkzeug.utils import secure_filename
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)

# --- CONFIGURATION ZA DATABASE NA UPLOADS ---
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'csv', 'json', 'xlsx', 'txt'}
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///research.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# Hakikisha folder la uploads lipo
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

# --- MODEL YA DATABASE ---
class Dataset(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    category = db.Column(db.String(50), nullable=False)
    filename = db.Column(db.String(100), nullable=False)

# Tengeneza database kama haipo
with app.app_context():
    db.create_all()

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@app.route('/')
def index():
    # Tunachukua data zote ili JavaScript iweze kuzichuja mtumiaji anapotafuta
    all_datasets = Dataset.query.all()
    return render_template('index.html', datasets=all_datasets)

@app.route('/catalog')
def catalog():
    # Hapa pia tunatuma data zote kusaidia Discovery Catalog search
    all_datasets = Dataset.query.all()
    return render_template('index.html', datasets=all_datasets)

@app.route('/settings')
def settings():
    return render_template('settings.html')

@app.route('/api/upload', methods=['POST'])
def upload():
    if 'file' not in request.files:
        return jsonify({"error": "Hakuna faili"}), 400
    
    file = request.files['file']
    title = request.form.get('title')
    category = request.form.get('category')

    if not title:
        return jsonify({"error": "Kichwa cha habari kinahitajika"}), 400

    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        file_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(file_path)
        
        # Hifadhi kwenye Database
        new_entry = Dataset(title=title, category=category, filename=filename)
        db.session.add(new_entry)
        db.session.commit()
        
        return jsonify({"message": f"Dataset '{title}' imehifadhiwa kikamilifu!"}), 200
    
    return jsonify({"error": "Aina ya faili hairuhusiwi"}), 400

if __name__ == '__main__':
    app.run(debug=True, port=5000) # Nimeongeza port ya Flask ya kawaida