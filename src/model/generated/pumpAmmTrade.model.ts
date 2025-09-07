import {Entity as Entity_, Column as Column_, PrimaryColumn as PrimaryColumn_, IntColumn as IntColumn_, StringColumn as StringColumn_, DateTimeColumn as DateTimeColumn_, BigIntColumn as BigIntColumn_} from "@subsquid/typeorm-store"

@Entity_()
export class PumpAmmTrade {
    constructor(props?: Partial<PumpAmmTrade>) {
        Object.assign(this, props)
    }

    @PrimaryColumn_()
    id!: string

    @IntColumn_({nullable: false})
    slot!: number

    @StringColumn_({nullable: false})
    signature!: string

    @StringColumn_({nullable: false})
    signer!: string

    @DateTimeColumn_({nullable: false})
    timestamp!: Date

    @StringColumn_({nullable: false})
    baseMint!: string

    @StringColumn_({nullable: false})
    quoteMint!: string

    @BigIntColumn_({nullable: true})
    baseAmountIn!: bigint | undefined | null

    @BigIntColumn_({nullable: true})
    baseAmountOut!: bigint | undefined | null

    @BigIntColumn_({nullable: true})
    maxQuoteAmountIn!: bigint | undefined | null

    @BigIntColumn_({nullable: true})
    minQuoteAmountOut!: bigint | undefined | null

    @BigIntColumn_({nullable: false})
    userBaseTokenReserves!: bigint

    @BigIntColumn_({nullable: false})
    userQuoteTokenReserves!: bigint

    @BigIntColumn_({nullable: false})
    poolBaseTokenReserves!: bigint

    @BigIntColumn_({nullable: false})
    poolQuoteTokenReserves!: bigint

    @BigIntColumn_({nullable: true})
    quoteAmountIn!: bigint | undefined | null

    @BigIntColumn_({nullable: true})
    quoteAmountOut!: bigint | undefined | null

    @BigIntColumn_({nullable: false})
    lpFeeBasisPoints!: bigint

    @BigIntColumn_({nullable: false})
    lpFee!: bigint

    @BigIntColumn_({nullable: false})
    protocolFeeBasisPoints!: bigint

    @BigIntColumn_({nullable: false})
    protocolFee!: bigint

    @BigIntColumn_({nullable: true})
    quoteAmountInWithLpFee!: bigint | undefined | null

    @BigIntColumn_({nullable: true})
    quoteAmountOutWithoutLpFee!: bigint | undefined | null

    @BigIntColumn_({nullable: true})
    userQuoteAmountIn!: bigint | undefined | null

    @BigIntColumn_({nullable: true})
    userQuoteAmountOut!: bigint | undefined | null

    @StringColumn_({nullable: false})
    pool!: string

    @StringColumn_({nullable: false})
    user!: string

    @StringColumn_({nullable: false})
    userBaseTokenAccount!: string

    @StringColumn_({nullable: false})
    userQuoteTokenAccount!: string

    @StringColumn_({nullable: false})
    protocolFeeRecipient!: string

    @StringColumn_({nullable: false})
    protocolFeeRecipientTokenAccount!: string
}
