import User from '../models/User.js';
import Post from '../models/Post.js';
import path, { dirname } from 'path';
import { fileURLToPath } from 'url';
import Comment from '../models/Comment.js';

//Create Post

export const createPost = async (req, res) => {
  try {
    const { title, text } = req.body;
    const user = await User.findById(req.userId);
    if (req.files?.image) {
      let fileName = Date.now().toString() + req.files.image.name; //присвоїли картинці унікальне імя
      const __dirname = dirname(fileURLToPath(import.meta.url)); // директорія де ми тут знаходимся
      req.files.image.mv(path.join(__dirname, '..', 'uploads', fileName)); //беремо картинку та поміщаємо в папку uploads

      const newPostWithImage = new Post({
        username: user.username,
        title,
        text,
        imgUrl: fileName,
        author: req.userId,
      });

      await newPostWithImage.save(); //створили пост
      await User.findByIdAndUpdate(req.userId, {
        // пушимо пост цього юзера
        $push: { posts: newPostWithImage },
      });
      return res.json(newPostWithImage);
    }

    const newPostWithoutImage = new Post({
      username: user.username,
      title,
      text,
      imgUrl: '',
      author: req.userId,
    });
    await newPostWithoutImage.save();
    await User.findByIdAndUpdate(req.userId, {
      $push: { posts: newPostWithoutImage },
    });
    return res.json(newPostWithoutImage);
  } catch (error) {
    console.log(error);
    res.json({ message: 'Щось пішло не так.' });
  }
};

//Get All Posts
export const getAll = async (req, res) => {
  try {
    const posts = await Post.find().sort('-createdAt');
    const popularPosts = await Post.find().limit(5).sort('-views');
    if (!posts) {
      return res.json({ message: 'Постів немає.' });
    }
    res.json({ posts, popularPosts });
  } catch (error) {
    res.json({ message: 'Ми не отримали всі пости, щось пішло не так.' });
  }
};

//Get Post by ID
export const getById = async (req, res) => {
  try {
    const post = await Post.findByIdAndUpdate(req.params.id, {
      $inc: { views: 1 },
    });
    res.json(post);
  } catch (error) {
    res.json({ message: 'Ми не отримали пост, щось пішло не так.' });
  }
};

//Get User Post
export const getMyPosts = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const list = await Promise.all(
      user.posts.map((post) => {
        return Post.findById(post._id);
      }),
    );
    res.json(list);
  } catch (error) {
    res.json({ message: 'Ми не отримали всі пости юзера, щось пішло не так.' });
  }
};

//Remove Post
export const removePost = async (req, res) => {
  try {
    const post = await Post.findByIdAndDelete(req.params.id);
    await User.findByIdAndUpdate(req.userId, {
      $pull: { posts: req.params.id },
    });

    res.json({ message: 'Пост видалено успішно.' });
  } catch (error) {
    res.json({
      message: 'Ми не змогли видалити пост юзера, щось пішло не так.',
    });
  }
};

//Update Post
export const updatePost = async (req, res) => {
  try {
    const { title, text, id } = req.body;
    const post = await Post.findById(id);
    if (req.files?.image) {
      let fileName = Date.now().toString() + req.files.image.name; //присвоїли картинці унікальне імя
      const __dirname = dirname(fileURLToPath(import.meta.url)); // директорія де ми тут знаходимся
      req.files.image.mv(path.join(__dirname, '..', 'uploads', fileName)); //беремо картинку та поміщаємо в папку uploads
      post.imgUrl = fileName || ''; // та додаємо в пост картинку
    }
    post.title = title;
    post.text = text;

    await post.save();

    res.json(post);
  } catch (error) {
    res.json({
      message: 'Ми не змогли оновити пост юзера, щось пішло не так.',
    });
  }
};

//Get Post Comments
export const getPostComments = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    const list = await Promise.all(
      post.comments.map((comment) => {
        return Comment.findById(comment);
      }),
    );
    res.json(list);
  } catch (error) {
    res.json({ message: 'Отримання постів не відбулось, щось не так' });
  }
};
