const Mongoose = require('mongoose')
const departmentSchema = Mongoose.Schema({
    dep_name:{
        type: String,
        require:true,
    },
},{timestamps:true});
const Dep = Mongoose.model('departments',departmentSchema);
module.exports = Dep;