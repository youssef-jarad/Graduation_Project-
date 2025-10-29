const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const Car = require('../models/car');
const protect = require('../middleware/authMiddleware');
const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

router.post('/', protect, upload.single('image'), async (req, res) => {
  try {
    const { marke, model, year, price, description } = req.body;
    if (!marke || !model || !year || !price) {
      return res.status(400).json({ message: 'Please fill all required fields.' });
    }
    const imagePath = req.file ? `/uploads/${req.file.filename}` : null;
    const car = new Car({
      user: req.user.id,
      marke,
      model,
      year,
      price,
      description,
      image: imagePath
    });
    await car.save();
    res.status(201).json(car);
  } catch (err) {
    if (req.file) await fs.unlink(req.file.path).catch(() => {});
    res.status(500).json({ message: 'Error adding car.' });
  }
});

router.get('/mycars', protect, async (req, res) => {
  try {
    const cars = await Car.find({ user: req.user.id });
    res.json(cars);
  } catch {
    res.status(500).json({ message: 'Error fetching cars.' });
  }
});

router.get('/', async (req, res) => {
  try {
    const cars = await Car.find();
    res.json(cars);
  } catch {
    res.status(500).json({ message: 'Error fetching cars.' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) return res.status(404).json({ message: 'Car not found.' });
    res.json(car);
  } catch {
    res.status(500).json({ message: 'Error fetching car.' });
  }
});

router.put('/:id', protect, upload.single('image'), async (req, res) => {
  try {
    const { marke, model, year, price, description } = req.body;
    const car = await Car.findById(req.params.id);
    if (!car) return res.status(404).json({ message: 'Car not found.' });
    if (car.user.toString() !== req.user.id) return res.status(401).json({ message: 'Unauthorized.' });

    if (req.file && car.image) {
      const oldPath = path.join(process.cwd(), car.image.replace('/uploads/', 'uploads/'));
      await fs.unlink(oldPath).catch(() => {});
      car.image = `/uploads/${req.file.filename}`;
    }

    car.marke = marke;
    car.model = model;
    car.year = year;
    car.price = price;
    car.description = description;

    await car.save();
    res.json(car);
  } catch (err) {
    if (req.file) await fs.unlink(req.file.path).catch(() => {});
    res.status(500).json({ message: 'Error updating car.' });
  }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) return res.status(404).json({ message: 'Car not found.' });
    if (car.user.toString() !== req.user.id) return res.status(401).json({ message: 'Unauthorized.' });

    if (car.image) {
      const filePath = path.join(process.cwd(), car.image.replace('/uploads/', 'uploads/'));
      await fs.unlink(filePath).catch(() => {});
    }

    await Car.findByIdAndDelete(req.params.id);
    res.json({ message: 'Car deleted successfully.' });
  } catch {
    res.status(500).json({ message: 'Error deleting car.' });
  }
});

router.post('/:id/review', protect, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const car = await Car.findById(req.params.id);
    if (!car) return res.status(404).json({ message: 'Car not found.' });

    const reviewed = car.reviews.some(r => r.user.toString() === req.user.id);
    if (reviewed) return res.status(400).json({ message: 'You already reviewed this car.' });

    const review = { user: req.user.id, rating: Number(rating), comment };
    car.reviews.push(review);
    await car.save();
    res.status(201).json(car.reviews);
  } catch {
    res.status(500).json({ message: 'Error adding review.' });
  }
});

module.exports = router;
