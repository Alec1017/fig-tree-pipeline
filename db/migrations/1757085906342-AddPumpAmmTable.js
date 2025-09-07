module.exports = class AddPumpAmmTable1757085906342 {
    name = 'AddPumpAmmTable1757085906342'

    async up(db) {
        await db.query(`
            CREATE TABLE "pump_amm_trade" (
                "id" character varying NOT NULL, 
                "slot" integer NOT NULL, 
                "signature" text NOT NULL, 
                "timestamp" TIMESTAMP WITH TIME ZONE NOT NULL, 
                "base_mint" text NOT NULL, 
                "quote_mint" text NOT NULL, 
                "base_amount_in" numeric, 
                "base_amount_out" numeric, 
                "max_quote_amount_in" numeric, 
                "min_quote_amount_out" numeric, 
                "user_base_token_reserves" numeric NOT NULL, 
                "user_quote_token_reserves" numeric NOT NULL, 
                "pool_base_token_reserves" numeric NOT NULL, 
                "pool_quote_token_reserves" numeric NOT NULL, 
                "quote_amount_in" numeric, 
                "quote_amount_out" numeric, 
                "lp_fee_basis_points" numeric NOT NULL, 
                "lp_fee" numeric NOT NULL, 
                "protocol_fee_basis_points" numeric NOT NULL, 
                "protocol_fee" numeric NOT NULL, 
                "quote_amount_in_with_lp_fee" numeric, 
                "quote_amount_out_without_lp_fee" numeric, 
                "user_quote_amount_in" numeric, 
                "user_quote_amount_out" numeric, 
                "pool" text NOT NULL, 
                "user" text NOT NULL, 
                "user_base_token_account" text NOT NULL, 
                "user_quote_token_account" text NOT NULL, 
                "protocol_fee_recipient" text NOT NULL, 
                "protocol_fee_recipient_token_account" text NOT NULL, 
                CONSTRAINT "PK_ac435a22360f65e475b96ac5157" PRIMARY KEY ("id")
            )`)
    }

    async down(db) {
        await db.query(`DROP TABLE "pump_amm_trade"`)
    }
}
