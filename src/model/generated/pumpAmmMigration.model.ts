import {Entity as Entity_, Column as Column_, PrimaryColumn as PrimaryColumn_, IntColumn as IntColumn_, StringColumn as StringColumn_, DateTimeColumn as DateTimeColumn_, BigIntColumn as BigIntColumn_} from "@subsquid/typeorm-store"

@Entity_()
export class PumpAmmMigration {
    constructor(props?: Partial<PumpAmmMigration>) {
        Object.assign(this, props)
    }

    @PrimaryColumn_()
    id!: string

    @IntColumn_({nullable: false})
    slot!: number

    @StringColumn_({nullable: false})
    signer!: string

    @StringColumn_({nullable: false})
    signature!: string

    @DateTimeColumn_({nullable: false})
    timestamp!: Date

    @IntColumn_({nullable: false})
    index!: number

    @StringColumn_({nullable: false})
    creator!: string

    @StringColumn_({nullable: false})
    baseMint!: string

    @StringColumn_({nullable: false})
    quoteMint!: string

    @IntColumn_({nullable: false})
    baseMintDecimals!: number

    @IntColumn_({nullable: false})
    quoteMintDecimals!: number

    @BigIntColumn_({nullable: false})
    baseAmountIn!: bigint

    @BigIntColumn_({nullable: false})
    quoteAmountIn!: bigint

    @BigIntColumn_({nullable: false})
    poolBaseAmount!: bigint

    @BigIntColumn_({nullable: false})
    poolQuoteAmount!: bigint

    @IntColumn_({nullable: false})
    minimumLiquidity!: number

    @BigIntColumn_({nullable: false})
    initialLiquidity!: bigint

    @BigIntColumn_({nullable: false})
    lpTokenAmountOut!: bigint

    @IntColumn_({nullable: false})
    poolBump!: number

    @StringColumn_({nullable: false})
    pool!: string

    @StringColumn_({nullable: false})
    lpMint!: string

    @StringColumn_({nullable: false})
    userBaseTokenAccount!: string

    @StringColumn_({nullable: false})
    userQuoteTokenAccount!: string

    @StringColumn_({nullable: false})
    coinCreator!: string
}
