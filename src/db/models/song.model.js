const mongoose = require("mongoose");

const songSchema = new mongoose.Schema({
  title:{
    type:String,
    required:true
  },
  artist:{
    type:String,
    required:true
  },
  image:{
    type:String,
    required:true
  },
  audio:{
    type:String,
    required:true
  },
  category:{
    type:String,
    enum:["sad","happy","focus","gym","relax"]
  },
  duration:{
    type:String
  }
},{timestamps:true});

module.exports = mongoose.model("Song",songSchema);