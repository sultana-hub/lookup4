const mongoose = require('mongoose')
const Schema = mongoose.Schema

const CommentSchema = new Schema({
  post: { 
    type: Schema.Types.ObjectId, 
    ref: 'post'
   
    },
  user: { 
    type: Schema.Types.ObjectId,
     ref: 'user'
    
    },
  text: { 
    type: String, 
    required: true 
},
  date: {
    type: Date, 
    default: Date.now 
}
});

const CommentModel = mongoose.model('comment', CommentSchema);

module.exports=CommentModel
