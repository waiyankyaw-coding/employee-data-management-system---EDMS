
const express = require('express');
const Mongo = require('mongoose');
const Elayout = require('express-ejs-layouts');
const employeeFormat = require('../models/employeeModel');
const Dep = require('../models/departmentModel');

const app = express();
   app.set('views','.././views');
   app.use(Elayout);
   app.set('view engine','ejs');
   app.set('layout','.././views/layout/default.ejs');
   app.use(express.static('.././public'));
   app.use(express.urlencoded({extended:true}));
   app.get('/', async(req,res)=>{
      const date = new Date();
      const oneMonthsAgo = date.setMonth(date.getMonth() -1);
       const newEmployees = await employeeFormat.find({createdAt:{$gte : oneMonthsAgo}}).sort({createdAt:-1});
      const newEmployeesLimitShow = await employeeFormat.find({createdAt:{$gte : oneMonthsAgo}}).sort({createdAt:-1}).limit(3);
      const employees = await employeeFormat.find();
       const deps = await Dep.find();
       const onLeaveEmployees =  await employeeFormat.find({status:'on-leave'});
    res.render('home',{departments:deps,employees:employees,newEmployees: newEmployees,onLeaveEmployees:onLeaveEmployees,newEmployeesLimitShow:newEmployeesLimitShow});
   });
   app.get('/dashboard',(req,res)=>{
      res.redirect('/');
   });
   app.get('/employees',async(req,res)=>{
       const search = req.query.search || '';
    const department = req.query.department || '';
    const status = req.query.status || '';
         const page = parseInt(req.query.page) || 1;
   const limit = 8;
   const skip = (page -1) * limit;
   const totalUsers = await employeeFormat.countDocuments();
         const filter =  search ? {
            $or:[
                 { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { employeeId: { $regex: search, $options: 'i' } }, 
            ]   
       }:{};
      const employeesData = await employeeFormat.find(filter).sort({createdAt:-1}).skip(skip).limit(limit);
      const totalPages = Math.ceil(totalUsers/limit);

      
      

   res.render('employees',{employees:employeesData,currentPage:page,totalPages:totalPages,search,department,status})
   });
app.get('/create/employee',(req,res)=>{
    res.render('add-employee');
});

	
app.post('/employees/add',async(req,res)=>{
   const employeeAdd = new employeeFormat({
             name :	req.body.fullName,
             email	: req.body.email,
             phone :	req.body.phone,
            dob:	req.body.dob,
            gender	:req.body.gender,
            address	:req.body.address,
              employee_id	:req.body.employeeId,
           department :	req.body.department,
           position :	req.body.position,
          joining_date:	req.body.joiningDate,
          salary:	req.body.salary,
         employment_type	:req.body.employmentType,
         status:	req.body.status,
         manager_supervisor :req.body.manager,
         skills:	req.body.skills,
        note : req.body.notes ,
   }); 
   await employeeAdd.save();
res.redirect('/employees');
});
//details of employees
app.get('/employees/view/:id',async(req,res)=>{
   const id = req.params.id;
     const details = await employeeFormat.findById(id);
        res.render('employee-details',{details});
});
//edit
app.get('/employees/details/:id',async(req,res)=>{
   const id = req.params.id;
    const employeeDetails = await employeeFormat.findById(id);
      res.render('employe-edit',{employeeDetails});
});
//update
app.post('/employees/details/:id',async (req,res)=>{
   const id = req.params.id;
        await employeeFormat.findByIdAndUpdate(id,{
         name :	req.body.name,
             email	: req.body.email,
             phone :	req.body.phone,
            dob:	req.body.dob,
            gender	:req.body.gender,
            address	:req.body.address,
              employee_id	:req.body.employee_Id,
           department :	req.body.department,
           position :	req.body.position,
          joining_date:	req.body.joining_date,
          salary:	req.body.salary,
         employment_type	:req.body.employment_type,
         status:	req.body.status,
         manager_supervisor :req.body.manager_supervisor,
         skills:	req.body.skills,
        note : req.body.notes ,
   })
    res.redirect(`/employees/view/${id}`);
});
//delete
app.get('/employees/delete/:id', async (req,res)=>{
     const id = req.params.id;
     await employeeFormat.findByIdAndDelete(id);
     res.redirect('/employees');
})
const connection = async()=>{
      await Mongo.connect('mongodb+srv://edm-by-kiee:4pMhdWBUhrxveSmO@edm.tatjvjp.mongodb.net/?appName=EDM');
      console.log('db connected')
       await app.listen(3000,()=>{
    console.log('starting..')
   })
}
connection();