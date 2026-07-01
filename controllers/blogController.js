const posts = require("../data/posts");
const connection = require("../data/db");

//index
const index = (req, res) => {
    const sql = "SELECT * FROM posts";
    connection.query(sql, (err, results) => {
        if (err) return res.status(500).json({error: "Database query error"});
        res.json(results);
    });
};

//show
const show = (req, res, next) => {
    const id = parseInt(req.params.id);
    const sql = "SELECT * FROM posts WHERE id = ?";
    connection.query(sql, [id], (err, results) => {
        if (err) return res.status(500).json({error: "Database query error"});
        if (results.length === 0) {
            console.log("Post not found");
            return res.status(404).json({error: "Post not found"});
        }
        const post = results[0];
        const tags_sql = `SELECT tags.label FROM post_tag 
                        inner join tags on post_tag.tag_id = tags.id 
                        WHERE post_tag.post_id = ?;`

        connection.query(tags_sql, [id], (err, tagsResults) => {
            if (err) return res.status(500).json({error: "Database tags query error"});

            const tags = tagsResults.map((tag) => tag.label);

            res.json({
                ...post,
                tags,
            });
        });
    });
};

//update
const update = (req, res, next) => {
    console.log("todo update post");
};

//create
const create = (req, res, next) => {
    const {title, content, image, tags} = req.body;
    const sql = "INSERT INTO posts (title, content, image) VALUES (?, ?, ?)";

    connection.query(sql, [title, content, image], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({error: "Failed to create post"});
        }
        const newPost = {id: result.insertId, title, content, image};

        res.status(201).json(newPost);
    });
};

//destroy
const destroy = (req, res, next) => {
    const id = parseInt(req.params.id);
    const sql = "DELETE FROM posts WHERE id = ?";
    connection.query(sql, [id], (err) => {
        if (err) return res.status(500).json({error: "Failed to delete post"});
        res.status(204).send();
    });
};

module.exports = {
    index,
    show,
    update,
    create,
    destroy,
};
