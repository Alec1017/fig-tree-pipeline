module.exports = class Data1757094843633 {
    name = 'Data1757094843633'

    async up(db) {
        await db.query(`CREATE TABLE "pump_amm_migration" (
            "id" character varying NOT NULL, 
            "slot" integer NOT NULL, 
            "signature" text NOT NULL, 
            "signer" text NOT NULL,
            "timestamp" TIMESTAMP WITH TIME ZONE NOT NULL, 
            "index" integer NOT NULL, 
            "creator" text NOT NULL, 
            "base_mint" text NOT NULL, 
            "quote_mint" text NOT NULL, 
            "base_mint_decimals" integer NOT NULL, 
            "quote_mint_decimals" integer NOT NULL, 
            "base_amount_in" numeric NOT NULL, 
            "quote_amount_in" numeric NOT NULL, 
            "pool_base_amount" numeric NOT NULL, 
            "pool_quote_amount" numeric NOT NULL, 
            "minimum_liquidity" integer NOT NULL, 
            "initial_liquidity" numeric NOT NULL, 
            "lp_token_amount_out" numeric NOT NULL, 
            "pool_bump" integer NOT NULL, 
            "pool" text NOT NULL, 
            "lp_mint" text NOT NULL, 
            "user_base_token_account" text NOT NULL, 
            "user_quote_token_account" text NOT NULL, 
            "coin_creator" text NOT NULL, 
            CONSTRAINT "PK_6a800950d786b5e7c637277f9ea" PRIMARY KEY ("id")
        )`)
    }

    async down(db) {
        await db.query(`DROP TABLE "pump_amm_migration"`)
    }
}
