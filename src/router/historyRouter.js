const historyController = require("../controller/historyController");
const router = require("express").Router();

router.route("/").get(historyController.getReservationList);
router.route("/:itemId").get(historyController.getReservation);
router.route("/:itemId").post(historyController.addReservation);

router.route("/:itemId/outbound/:hId").put(historyController.setOutbound);
router.route("/:itemId/inbound/:hId").put(historyController.setInbound);
router.route("/:itemId/cancel/:hId").delete(historyController.cancelReservation);

module.exports = router;