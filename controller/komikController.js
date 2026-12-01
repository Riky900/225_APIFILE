const db = require("../models");

const Komik = db.Komik;
const Penulis = db.Penulis;
const Genre = db.Genre;

// genre_ids bisa berupa array (JSON), "1,2" atau "1" (form-data)
function normalizeGenreIds(value) {
    if (value === undefined || value === null || value === "") return undefined;
    if (Array.isArray(value)) return value.map(Number);
    if (typeof value === "string") {
        try {
            const parsed = JSON.parse(value);
            if (Array.isArray(parsed)) return parsed.map(Number);
            return [Number(parsed)];
        } catch (e) {
            return value.split(",").map((v) => Number(v.trim())).filter((v) => !isNaN(v));
        }
    }
    return [Number(value)];
}

const includeRelasi = [
    {
        model: Penulis,
        as: "penulis",
        attributes: ["id", "nama", "email"]
    },
    {
        model: Genre,
        as: "genre",
        through: {
            attributes: []
        }
    }
];

async function getAll(req, res) {
    try {
        const komik = await Komik.findAll({
            include: includeRelasi
        });

        return res.status(200).json(komik);

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
}

async function create(req, res) {
    try {
        const {
            judul,
            sinopsis,
            tahun_terbit,
            penulis_id
        } = req.body;
        const genre_ids = normalizeGenreIds(req.body.genre_ids);

        const penulis = await Penulis.findByPk(penulis_id);
        if (!penulis) {
            return res.status(404).json({
                message: "Penulis tidak ditemukan."
            });
        }

        const gambar = req.file
            ? req.file.filename
            : null;

        const komik = await Komik.create({
            judul,
            sinopsis,
            tahun_terbit,
            gambar,
            penulis_id
        });

        if (genre_ids && genre_ids.length > 0) {
            const genres = await Genre.findAll({
                where: {
                    id: genre_ids
                }
            });

            await komik.setGenre(genres);
        }

        const result = await Komik.findByPk(komik.id, {
            include: includeRelasi
        });

        return res.status(201).json({
            message: "Komik berhasil ditambahkan.",
            data: result
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
}

async function update(req, res) {
    try {
        const { id } = req.params;

        const {
            judul,
            sinopsis,
            tahun_terbit,
            penulis_id
        } = req.body;
        const genre_ids = normalizeGenreIds(req.body.genre_ids);

        const komik = await Komik.findByPk(id);

        if (!komik) {
            return res.status(404).json({
                message: "Komik tidak ditemukan."
            });
        }

        await komik.update({
            judul,
            sinopsis,
            tahun_terbit,
            penulis_id
        });

        if (genre_ids) {
            const genres = await Genre.findAll({
                where: {
                    id: genre_ids
                }
            });

            await komik.setGenre(genres);
        }

        const result = await Komik.findByPk(id, {
            include: includeRelasi
        });

        return res.status(200).json({
            message: "Komik berhasil diperbarui.",
            data: result
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
}

async function remove(req, res) {
    try {
        const { id } = req.params;

        const komik = await Komik.findByPk(id);

        if (!komik) {
            return res.status(404).json({
                message: "Komik tidak ditemukan."
            });
        }

        await komik.destroy();

        return res.status(200).json({
            message: "Komik berhasil dihapus."
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
}

module.exports = {
    getAll,
    create,
    update,
    remove
};
