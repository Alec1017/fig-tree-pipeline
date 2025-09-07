module.exports = class AddSignerToPumpAmmTable1757180296246 {
    name = 'AddSignerToPumpAmmTable1757180296246'

    async up(db) {
        await db.query(`ALTER TABLE "pump_amm_trade" ADD "signer" text NOT NULL`)
    }

    async down(db) {
        await db.query(`ALTER TABLE "pump_amm_trade" DROP COLUMN "signer"`)
    }
}
