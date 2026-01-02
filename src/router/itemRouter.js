const { multer } = require("../../configs/gcpConfigs");
const itemController = require("../controller/itemController");
const router = require("express").Router();

router.route("/list").get(itemController.getItemList);
router.route("/:code").get(itemController.getItem);

router.route("/add").post(multer.single("file"), itemController.addItem);

router.route("/:itemId/image").post(multer.single("file"), itemController.insertImage);
router.route("/:itemId/image").put(multer.single("file"), itemController.updateImage);
router.route("/:itemId/price").put(itemController.updatePrice);

module.exports = router;