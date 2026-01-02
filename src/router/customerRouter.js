const customerController = require("../controller/customerController");
const router = require("express").Router();

router.route("/list").get(customerController.getCustomer);

router.route("/add").post(customerController.addCustomer);


module.exports = router;