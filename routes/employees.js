import express from "express";
import joi from "joi";

const router = express.Router();

const employees = [
  { id: 1, name: "John", age: 30, position: "Developer" },
  { id: 2, name: "Jane", age: 25, position: "Designer" },
  { id: 3, name: "Doe", age: 22, position: "Intern" },
  { id: 4, name: "Smith", age: 28, position: "Manager" },
  { id: 5, name: "Emily", age: 35, position: "HR" },
  { id: 6, name: "Michael", age: 40, position: "CTO" },
  { id: 7, name: "Sarah", age: 32, position: "CFO" },
  { id: 8, name: "David", age: 29, position: "Sales" },
  { id: 9, name: "Laura", age: 27, position: "Marketing" },
  { id: 10, name: "Chris", age: 31, position: "Support" },
];

//!Get All Employees
router.get("/", (req, res) => {
  res.status(200).json(employees);
});

//!get Single Emp
router.get("/:id", (req, res) => {
  let emp = employees.find((ele) => ele.id === Number(req.params.id));
  if (emp) {
    res.status(200).json(emp, { message: "created Successfully" });
  } else {
    res.status(404).json({ message: " employee not found" });
  }
});

//!post Single Emp
router.post("/addEmp", (req, res) => {
  //!how to use joi (validation library)
  const { error } = validateEmployee(req.body);
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  } else {
    let emp = {
      id: employees.length + 1,
      name: req.body.name,
      age: req.body.age,
      position: req.body.position,
    };
    employees.push(emp);
    res.status(201).json(emp);
  }
});

//!update Single Emp
router.put("/Update/:id", (req, res) => {
  const { error } = validateEmployee(req.body);
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  } else {
    let emp = employees.find((ele) => ele.id === Number(req.params.id));
    if (emp) {
      emp.name = req.body.name;
      emp.age = req.body.age;
      emp.position = req.body.position;
      res.status(200).json(emp);
    } else {
      return res.status(404).json({ message: "Employee not found" });
    }
  }

  let emp = employees.find((ele) => ele.id === Number(req.params.id));
  if (emp) {
    employees.splice(employees.indexOf(emp), 1);
  } else {
    return res.status(404).json({ message: "Employee not found" });
  }
});

//!delete Single Emp
router.delete("/Delete/:id", (req, res) => {
  let emp = employees.find((ele) => ele.id === Number(req.params.id));
  if (emp) {
    employees.splice(employees.indexOf(emp), 1);
  } else {
    return res.status(404).json({ message: "Employee not found" });
  }
});
router.delete("/Delete/:id", (req, res) => {
  let emp = employees.find((ele) => ele.id === Number(req.params.id));
  if (emp) {
    employees.splice(employees.indexOf(emp), 1);
  } else {
    return res.status(404).json({ message: "Employee not found" });
  }
});

//! Validation function for employee data
function validateEmployee(employee) {
  const schema = joi.object({
    name: joi.string().trim().max(50).required(),
    age: joi.number().required(),
    position: joi.string().trim().max(50).required(),
  });
  return schema.validate(employee);
}
export default router;
