package com.bnt.dataclient.atm.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;

import java.io.Serializable;
import java.math.BigInteger;

@Entity
@Table(name="options")
@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@ToString
public class Options extends BnBaseEntity implements Serializable {

    private static final long serialVersionUID = 1L;

    @Column(nullable=true)
    private Integer dccflag;

    @Column(nullable=true)
    private BigInteger userchange;

    @Column(name="currencyid", nullable=true)
    private BigInteger currencyid;

    @Column(name="inherit_dccflag", nullable=true)
    private Integer inheritDccflag;

    @Column(name="inherit_currencyid", nullable=true)
    private Integer inheritCurrencyid;

    public Integer getDccflag() {
        return dccflag;
    }

    public BigInteger getUserchange() {
        return userchange;
    }

    public BigInteger getCurrency() {
        return currencyid;
    }

    public Integer getInheritDccflag() {
        return inheritDccflag;
    }

    public Integer getInheritCurrencyid() {
        return inheritCurrencyid;
    }

    public void setDccflag(Integer dccflag) {
        this.dccflag = dccflag;
    }

    public void setUserchange(BigInteger userchange) {
        this.userchange = userchange;
    }

    public void setCurrency(BigInteger currencyid) {
        this.currencyid = currencyid;
    }

    public void setInheritDccflag(Integer inheritDccflag) {
        this.inheritDccflag = inheritDccflag;
    }

    public void setInheritCurrencyid(Integer inheritCurrencyid) {
        this.inheritCurrencyid = inheritCurrencyid;
    }


}
